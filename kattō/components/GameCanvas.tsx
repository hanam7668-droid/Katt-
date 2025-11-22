
import React, { useEffect, useRef } from 'react';
import { 
    GRAVITY, GRAVITY_FAST, JUMP_FORCE, INITIAL_SPEED, 
    SPEED_INCREMENT, ZONE_CONFIGS, SKINS, COYOTE_TIME, JUMP_BUFFER,
    SQUASH_X_JUMP, SQUASH_Y_JUMP, SQUASH_X_LAND, SQUASH_Y_LAND
} from '../constants';
import { Skin, Season, GameZone, ObstacleType } from '../types';
import { audioService } from '../services/audioService';

interface GameCanvasProps {
  activeSkinId: string;
  onGameOver: (score: number, starsCollected: number) => void;
  onCollectStar: () => void;
  season: Season;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ activeSkinId, onGameOver, onCollectStar, season }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | null>(null);
  
  // Cache active skin to avoid array lookups every frame
  const activeSkinRef = useRef<Skin>(SKINS[0]);

  useEffect(() => {
      const found = SKINS.find(s => s.id === activeSkinId);
      if (found) activeSkinRef.current = found;
  }, [activeSkinId]);

  // Track input state separately from the game loop state
  const inputState = useRef({
    isHolding: false,
    isPressed: false,
    inputStartTime: 0,
    jumpBufferTimer: 0, // Buffers input right before landing
  });

  const gameState = useRef({
    isPlaying: true,
    zone: 'BEIJING' as GameZone,
    frameCount: 0,
    speed: INITIAL_SPEED,
    score: 0,
    starsCollected: 0,
    width: 0,
    height: 0,
    player: {
      x: 50,
      y: 200,
      width: 36,
      height: 32,
      dy: 0,
      grounded: false,
      doubleJump: true,
      scaleX: 1,
      scaleY: 1,
      
      coyoteTimer: 0,      // Time allowance after walking off ledge
      blinkTimer: 0,       // AI Visuals
      earTwitchTimer: 0,   // Idle animation
      lookOffsetY: 0,      // Vertical look direction
      nearEdge: false,     // Is near platform edge?
      currentPlatWidth: 0, // Width of current platform
    },
    platforms: [] as any[],
    obstacles: [] as any[],
    items: [] as any[],
    bgLayers: {
        stars: [] as any[],
        farCity: [] as any[],
        midCity: [] as any[],
        lights: [] as any[] // Foreground Bokeh
    },
    particles: [] as any[],
  });

  // Helper to pick a random zone
  const pickRandomZone = (): GameZone => {
      const zones: GameZone[] = ['BEIJING', 'TOKYO', 'NEW_YORK', 'MOSCOW', 'LONDON', 'PARIS', 'RIO', 'CAIRO', 'LUMERION', 'CELESTIAL'];
      return zones[Math.floor(Math.random() * zones.length)];
  };

  const initGame = (width: number, height: number) => {
    // Initialize with RANDOM zone
    const startZone = pickRandomZone();

    // Initialize Parallax Layers
    const stars = [];
    for(let i=0; i<40; i++) stars.push({x: Math.random()*width, y: Math.random()*height/1.5, s: Math.random()*2});

    const farCity = [];
    for(let i=0; i<6; i++) farCity.push({
        x: i * 250, 
        w: 150 + Math.random()*100, 
        h: 200 + Math.random()*150,
        type: Math.random() > 0.7 ? 'LANDMARK' : 'BUILDING', // For special city shapes
        decoration: Math.random() // Random seed for decorations (flowers, etc)
    });
    
    const midCity = [];
    for(let i=0; i<5; i++) midCity.push({
        x: i * 300, 
        w: 180 + Math.random()*80, 
        h: 100 + Math.random()*100, 
        windows: true,
        decoration: Math.random()
    });

    // Foreground Lights (Bokeh)
    const lights = [];
    for(let i=0; i<5; i++) lights.push({
        x: Math.random() * width,
        y: height - Math.random() * 200,
        size: 10 + Math.random() * 30,
        speed: 1.2 + Math.random() * 0.5,
        color: Math.random() > 0.5 ? '#f1c40f' : '#e056fd'
    });

    gameState.current = {
      isPlaying: true,
      zone: startZone,
      frameCount: 0,
      speed: INITIAL_SPEED,
      score: 0,
      starsCollected: 0,
      width,
      height,
      player: { 
        x: width * 0.15, 
        y: height - 300, 
        width: 36, 
        height: 32, 
        dy: 0, 
        grounded: false, 
        doubleJump: true, 
        scaleX: 1, 
        scaleY: 1,
        coyoteTimer: 0,
        blinkTimer: 0,
        earTwitchTimer: 0,
        lookOffsetY: 0,
        nearEdge: false,
        currentPlatWidth: 0,
      },
      platforms: [{ x: 0, y: height - 120, width: width * 2, height: 120, type: 0, moveType: 'STATIC' }],
      obstacles: [],
      items: [],
      bgLayers: { stars, farCity, midCity, lights },
      particles: [],
    };
  };

  const createParticles = (x: number, y: number, count: number, color: string, type: string = 'NORMAL') => {
    for (let i = 0; i < count; i++) {
        let size = Math.random() * 5 + 2;
        let life = 1.0;
        let vx = (Math.random() - 0.5) * 8;
        let vy = (Math.random() - 0.5) * 8;

        if (type === 'MAGIC_PUFF') {
            size = Math.random() * 6 + 3;
            vy = Math.random() * 2 - 1; // Float horizontally mostly
            vx = (Math.random() - 0.5) * 4;
            life = 0.8;
        } else if (type === 'DUST') {
             vx = (Math.random() - 0.5) * 6;
             vy = -Math.random() * 2;
        } else if (type === 'SPARKLE') {
             size = Math.random() * 3 + 1;
        } else if (type === 'FIRE') {
             vx = (Math.random() - 0.5) * 2;
             vy = -Math.random() * 4 - 2;
             size = Math.random() * 3 + 2;
        } else if (type === 'SNOW_PUFF') {
             vx = (Math.random() - 0.5) * 3;
             vy = (Math.random() - 0.5) * 3;
        } else if (type === 'BINARY') {
             vx = (Math.random() - 0.5) * 4;
             vy = (Math.random() - 0.5) * 4;
        } else if (type === 'LEAF') {
            vx = (Math.random() - 0.5) * 4;
            vy = Math.random() * 2;
        } else if (type === 'SMOKE') {
             vx = (Math.random() - 0.5) * 2;
             vy = -Math.random() * 2;
             size = Math.random() * 5 + 3;
             color = 'rgba(200, 200, 200, 0.4)';
        } else if (type === 'PETAL') {
             vx = (Math.random() - 0.5) * 2;
             vy = Math.random() * 1.5 + 0.5; // Fall down
             size = Math.random() * 4 + 2;
             life = 2.0; // Longer life
        } else if (type === 'POLLEN') {
             vx = (Math.random() - 0.5) * 0.5;
             vy = (Math.random() - 0.5) * 0.5;
             size = Math.random() * 2;
             life = 1.5;
        } else if (type === 'BUBBLE') {
             vx = (Math.random() - 0.5) * 1;
             vy = -Math.random() * 2 - 1; // Float up
             size = Math.random() * 4 + 2;
             life = 1.2;
        } else if (type === 'SAND') {
             vx = -Math.random() * 10 - 5; // Fast horizontal wind
             vy = (Math.random() - 0.5) * 1;
             size = Math.random() * 2 + 1;
             life = 0.8;
        } else if (type === 'LUMERION_GLOW') {
             vx = (Math.random() - 0.5) * 2;
             vy = -Math.random() * 2 - 1; // Float Up
             size = Math.random() * 3;
             life = 1.5;
        } else if (type === 'HEART') {
             vx = (Math.random() - 0.5) * 2;
             vy = -Math.random() * 2 - 1; // Float Up
             size = Math.random() * 4 + 2;
             life = 1.2;
        }

      gameState.current.particles.push({
        x, y, vx, vy, life, color, size, type
      });
    }
  };

  useEffect(() => {
    const startInput = (e: Event) => {
        if (!gameState.current.isPlaying) return;
        if (e.type === 'touchstart' || e.type === 'touchmove') e.preventDefault(); 
        inputState.current.isPressed = true;
        inputState.current.isHolding = true;
        inputState.current.inputStartTime = Date.now();
        // Buffer jump input if clicked slightly before landing
        inputState.current.jumpBufferTimer = Date.now() + JUMP_BUFFER;
    };

    const endInput = () => {
        inputState.current.isHolding = false;
        inputState.current.isPressed = false;
    };

    window.addEventListener('keydown', (e) => {
        if (e.code === 'Space' || e.code === 'ArrowUp') startInput(e);
    });
    window.addEventListener('keyup', endInput);
    window.addEventListener('touchstart', startInput, { passive: false });
    window.addEventListener('touchend', endInput);
    window.addEventListener('mousedown', startInput);
    window.addEventListener('mouseup', endInput);
    
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const updateSize = () => {
          const dpr = window.devicePixelRatio || 1;
          const rect = canvas.getBoundingClientRect();
          canvas.width = rect.width * dpr;
          canvas.height = rect.height * dpr;
          const ctx = canvas.getContext('2d');
          if (ctx) ctx.scale(dpr, dpr);
          gameState.current.width = rect.width;
          gameState.current.height = rect.height;
          if (gameState.current.frameCount === 0) initGame(rect.width, rect.height);
      };
      updateSize();
      const resizeObserver = new ResizeObserver(() => updateSize());
      resizeObserver.observe(canvas);
      requestRef.current = requestAnimationFrame(loop);
      
      return () => {
        window.removeEventListener('keydown', startInput);
        window.removeEventListener('keyup', endInput);
        window.removeEventListener('touchstart', startInput);
        window.removeEventListener('touchend', endInput);
        window.removeEventListener('mousedown', startInput);
        window.removeEventListener('mouseup', endInput);
        resizeObserver.disconnect();
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
      };
    }
  }, [season]); 

  const loop = () => {
      if (!canvasRef.current) return;
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
          update(gameState.current.width, gameState.current.height);
          draw(ctx, gameState.current.width, gameState.current.height);
      }
      requestRef.current = requestAnimationFrame(loop);
  }

  const update = (width: number, height: number) => {
    const state = gameState.current;
    if (!state.isPlaying) return;
    const p = state.player;
    const skin = activeSkinRef.current; // Use ref for performance
    const now = Date.now();

    // --- CONTINUOUS SKIN EFFECTS (Throttled) ---
    if (state.frameCount % 8 === 0) {
        if (skin.effectType === 'FIRE') {
            createParticles(p.x + p.width/2, p.y + p.height - 5, 1, '#e17055', 'FIRE');
        } else if (skin.effectType === 'SPARKLE' || skin.effectType === 'MAGIC') {
            if (Math.random() > 0.5) createParticles(p.x + p.width/2, p.y + p.height/2, 1, skin.glowColor, 'SPARKLE');
        } else if (skin.effectType === 'SNOW') {
             createParticles(p.x + p.width/2, p.y + p.height, 1, 'white', 'SNOW_PUFF');
        } else if (skin.effectType === 'GLITCH') {
             if (Math.random() > 0.9) createParticles(p.x + p.width/2, p.y + p.height/2, 1, '#00ff00', 'BINARY');
        } else if (skin.effectType === 'NATURE') {
             if (Math.random() > 0.8) createParticles(p.x + p.width/2, p.y + p.height/2, 1, '#00b894', 'LEAF');
        } else if (skin.effectType === 'SMOKE') {
             createParticles(p.x + p.width/2, p.y + p.height, 1, '#b2bec3', 'SMOKE');
        } else if (skin.effectType === 'PETAL') {
             createParticles(p.x + p.width/2, p.y + p.height/2, 1, '#fd79a8', 'PETAL');
        } else if (skin.effectType === 'BUBBLE') {
             createParticles(p.x + p.width/2, p.y + p.height/2, 1, '#74b9ff', 'BUBBLE');
        } else if (skin.effectType === 'HEART') {
             createParticles(p.x + p.width/2, p.y + p.height/2, 1, '#ff4081', 'HEART');
        }
    }

    // --- CAIRO SAND EFFECT ---
    if (state.zone === 'CAIRO' && Math.random() > 0.8) {
        createParticles(width, Math.random() * height, 1, '#e6be8a', 'SAND');
    }

    // --- LUMERION GLOW EFFECT ---
    if (state.zone === 'LUMERION' && Math.random() > 0.85) {
        createParticles(Math.random() * width, height, 1, '#69f0ae', 'LUMERION_GLOW');
    }

    // --- SEASONAL PARTICLES (SPRING) ---
    if (season === 'SPRING') {
         if (Math.random() > 0.94) createParticles(Math.random() * width, -20, 1, '#fd79a8', 'PETAL'); // Pink petals
         if (Math.random() > 0.96) createParticles(Math.random() * width, Math.random() * height, 1, '#ecf0f1', 'POLLEN'); // White/Yellow pollen
    }

    // --- IDLE & REACTION ANIMATIONS ---
    // Breathing and swaying logic
    const breatheSpeed = 0.1;
    // Tail wag
    const tailWagBase = Math.sin(state.frameCount * 0.15);

    if (p.grounded) {
         // Ear Twitch
         if (p.earTwitchTimer <= 0 && Math.random() > 0.98) {
             p.earTwitchTimer = 15; // Brief twitch
         }
         if (p.earTwitchTimer > 0) p.earTwitchTimer--;
         
         // Look Down at Edge
         p.lookOffsetY = p.nearEdge ? 3 : 0;
    } else {
        p.earTwitchTimer = 0;
        // Look up/down based on velocity
        if (p.dy < -5) p.lookOffsetY = -3; // Look up
        else if (p.dy > 5) p.lookOffsetY = 3; // Look down
        else p.lookOffsetY = 0;
    }


    // --- PHYSICS & JUMP LOGIC (INSTANT) ---

    // Coyote Time Check (Grounded recently?)
    const canJump = p.grounded || (p.coyoteTimer > now) || p.doubleJump;
    const wantsToJump = (inputState.current.isPressed || inputState.current.jumpBufferTimer > now);

    if (wantsToJump && canJump) {
        // Consume inputs
        inputState.current.isPressed = false;
        inputState.current.jumpBufferTimer = 0;
        
        let jumpPower = JUMP_FORCE;

        if (p.grounded || p.coyoteTimer > now) {
            p.dy = jumpPower;
            p.grounded = false;
            p.coyoteTimer = 0; // consumed
            // Reset double jump
            p.doubleJump = true; 
            
            // Visual Stretch (No physical delay)
            p.scaleX = SQUASH_X_JUMP; p.scaleY = SQUASH_Y_JUMP; 
            
            // Magic Puffs - Reduced count for performance
            createParticles(p.x + p.width/2, p.y + p.height, 3, '#ecf0f1', 'DUST');
            createParticles(p.x + p.width/2, p.y + p.height/2, 2, skin.glowColor, 'MAGIC_PUFF');
            
            if (skin.effectType === 'HEART') createParticles(p.x + p.width/2, p.y + p.height/2, 4, '#ff4081', 'HEART');

            audioService.playJump();
        } else if (p.doubleJump) {
            p.dy = jumpPower * 0.9;
            p.doubleJump = false;
            p.scaleX = SQUASH_X_JUMP; p.scaleY = SQUASH_Y_JUMP;
            
            createParticles(p.x + p.width/2, p.y + p.height/2, 4, skin.glowColor, 'MAGIC_PUFF');
            if (skin.effectType === 'HEART') createParticles(p.x + p.width/2, p.y + p.height/2, 4, '#ff4081', 'HEART');
            audioService.playJump();
        }
    }

    // 3. Variable Gravity (Jump Height Control)
    // If player is moving up AND NOT holding button, apply heavy gravity for precise jumps
    if (p.dy < 0 && !inputState.current.isHolding) {
        p.dy += GRAVITY_FAST;
    } else {
        p.dy += GRAVITY;
    }

    p.y += p.dy;

    // --- ANIMATION RECOVERY ---
    // Smoothly return to normal scale (1,1) OR Breathing Idle
    let targetScaleX = 1;
    let targetScaleY = 1;

    if (p.grounded) {
        // Idle Breathing
        const breatheAmp = 0.04; // Slight bounce
        targetScaleY = 1 + Math.sin(state.frameCount * breatheSpeed) * breatheAmp;
        targetScaleX = 1 - Math.sin(state.frameCount * breatheSpeed) * breatheAmp;
    } else {
        // Air deformation based on velocity
        // Moving up = stretch Y, Moving down = normalize/squash slightly
        const stretchAmount = Math.min(Math.abs(p.dy) * 0.03, 0.35); // Enhanced stretch
        if (p.dy < 0) {
             // Stretch up
             targetScaleX = 1 - stretchAmount * 0.5; 
             targetScaleY = 1 + stretchAmount;
        } else {
             // Falling - normalize
             targetScaleX = 1; 
             targetScaleY = 1;
        }
    }

    // Interpolate current scale to target (Spring effect - Tighter spring)
    p.scaleX += (targetScaleX - p.scaleX) * 0.25;
    p.scaleY += (targetScaleY - p.scaleY) * 0.25;


    // --- GAME WORLD UPDATE ---
    
    state.score += 0.2;
    if (state.speed < 18) state.speed += SPEED_INCREMENT; // Smooth acceleration over time

    // Background Parallax
    state.bgLayers.stars.forEach(s => { s.x -= state.speed * 0.02; if (s.x < 0) s.x = width; });
    state.bgLayers.farCity.forEach(b => { 
        b.x -= state.speed * 0.1; 
        if (b.x + b.w < 0) {
             b.x = width; 
             // Randomize building types when recycling
             b.type = Math.random() > 0.7 ? 'LANDMARK' : 'BUILDING';
             b.h = 200 + Math.random()*150;
             b.decoration = Math.random();
        }
    });
    state.bgLayers.midCity.forEach(b => { 
        b.x -= state.speed * 0.2; 
        if (b.x + b.w < 0) {
            b.x = width;
            b.decoration = Math.random();
        }
    });
    
    // Foreground Lights (Bokeh) Update
    state.bgLayers.lights.forEach(l => {
        l.x -= state.speed * l.speed;
        if (l.x + l.size < 0) {
            l.x = width + Math.random() * 200;
            l.y = height - Math.random() * 200;
            l.speed = 1.2 + Math.random() * 0.5;
        }
    });

    // Platform Collision & Movement
    let wasGrounded = p.grounded;
    p.grounded = false;
    p.nearEdge = false;
    
    for (const plat of state.platforms) {
         // FAIR HITBOX: Slightly narrower than player sprite
         const hitX = p.x + 10;
         const hitW = p.width - 20;
         
         // Dynamic snap threshold: Prevent snapping to top from too far below
         const snapThreshold = Math.max(20, p.dy + 10);

         if (p.y + p.height >= plat.y && 
             p.y + p.height <= plat.y + snapThreshold && 
             hitX + hitW > plat.x && 
             hitX < plat.x + plat.width && 
             p.dy >= 0) {
             
             if (!wasGrounded) {
                 // LANDING IMPACT
                 p.scaleX = SQUASH_X_LAND; p.scaleY = SQUASH_Y_LAND; 
                 createParticles(p.x + p.width/2, p.y + p.height, 4, '#bdc3c7', 'DUST');
                 audioService.playLand();
             }
             p.grounded = true;
             p.dy = 0;
             p.y = plat.y - p.height;
             p.doubleJump = true;
             p.coyoteTimer = now + COYOTE_TIME; // Reset coyote timer while grounded
             p.currentPlatWidth = plat.width;

             // Check if near edge (for visual reaction)
             const distToEdge = (plat.x + plat.width) - (p.x + p.width);
             if (distToEdge < 40 && distToEdge > 0) p.nearEdge = true;
             
             // Moving platform logic
             if (plat.moveType === 'VERTICAL') {
                 p.y += plat.vy;
             }
         }
         
         // Move platform
         plat.x -= state.speed;
         
         if (plat.moveType === 'VERTICAL') {
             plat.y += plat.vy;
             if (plat.y < plat.minY || plat.y > plat.maxY) plat.vy *= -1;
         } else if (plat.moveType === 'HORIZONTAL') {
             plat.moveTimer += 0.05;
             // Oscillate position slightly relative to scroll
             plat.x += Math.sin(plat.moveTimer) * 3;
         }
    }

    // Fall off ledge handling
    if (wasGrounded && !p.grounded && p.dy >= 0) {
        // Just walked off edge, set coyote timer
        p.coyoteTimer = now + COYOTE_TIME;
        p.nearEdge = false;
    }

    if (p.y > height) {
        state.isPlaying = false;
        onGameOver(Math.floor(state.score), state.starsCollected);
    }

    // Obstacles
    state.obstacles.forEach(o => {
        o.x -= state.speed;
        
        // --- LASER Logic ---
        if (o.type === ObstacleType.LASER) {
            o.timer++;
            if (o.timer > 120) { // 2 seconds cycle
                o.active = !o.active;
                o.timer = 0;
            }
            if (!o.active) return; // Safe when inactive
        }
        
        // --- DRONE Movement ---
        if (o.type === ObstacleType.DRONE || o.type === ObstacleType.GOLDEN_GUARDIAN) {
            if (o.baseY === undefined) o.baseY = o.y;
            
            if (o.movePattern === 'CIRCLE') {
                o.timer = (o.timer || 0) + 0.05;
                o.x += Math.cos(o.timer) * 3; // Circular motion X
                o.y = o.baseY + Math.sin(o.timer) * 30; // Circular motion Y
            } else {
                // Default Sine Wave
                o.y = o.baseY + Math.sin(state.frameCount * 0.05) * 30;
            }
        }
        
        // Fair Collision Logic
        let hitX = p.x + 12; // Tight hurtbox side
        let hitW = p.width - 24;
        let hitY = p.y + 12; // Tight hurtbox top/bottom
        let hitH = p.height - 14;

        // Type-specific hitbox adjustments
        if (o.type === ObstacleType.ANTENNA || o.type === ObstacleType.SPIKE || o.type === ObstacleType.TRAFFIC_CONE || o.type === ObstacleType.WIRE || o.type === ObstacleType.LIGHT_VINE || o.type === ObstacleType.LIGHT_ARROW || o.type === ObstacleType.LASER) {
            // Narrow obstacles
             if (hitX < o.x + 20 && 
                hitX + hitW > o.x + 10 && 
                hitY < o.y + o.height && 
                hitY + hitH > o.y) {
                    state.isPlaying = false;
                    audioService.playGameOver();
                    onGameOver(Math.floor(state.score), state.starsCollected);
                }
        } else if (o.type === ObstacleType.DRONE || o.type === ObstacleType.BIRD || o.type === ObstacleType.MACAW || o.type === ObstacleType.LANTERN || o.type === ObstacleType.CRESCENT_LANTERN || o.type === ObstacleType.SCORPION || o.type === ObstacleType.LEAF_SPIRIT || o.type === ObstacleType.SPORE || o.type === ObstacleType.GOLDEN_GUARDIAN || o.type === ObstacleType.CELESTIAL_RING) {
             // Moving/Floating obstacles & Small ones
             const margin = (o.type === ObstacleType.SCORPION || o.type === ObstacleType.SPORE) ? 2 : 5;
             if (hitX < o.x + o.width - margin && 
                hitX + hitW > o.x + margin && 
                hitY < o.y + o.height - margin && 
                hitY + hitH > o.y + margin) {
                    state.isPlaying = false;
                    audioService.playGameOver();
                    onGameOver(Math.floor(state.score), state.starsCollected);
                }
        } else {
            // General Box (Chimney, AC, Vent, Billboard)
            if (hitX < o.x + o.width && 
                hitX + hitW > o.x && 
                hitY < o.y + o.height && 
                hitY + hitH > o.y) {
                state.isPlaying = false;
                audioService.playGameOver();
                onGameOver(Math.floor(state.score), state.starsCollected);
            }
        }
    });
    
    // Items (Coin/Star collection) - EXPANDED HITBOX FOR "MAGNETIC" FEEL
    const COLLECTION_RADIUS = 35; // Huge pick-up radius
    state.items.forEach((i, idx) => {
        i.x -= state.speed;
        if (p.x < i.x + i.width + COLLECTION_RADIUS && 
            p.x + p.width > i.x - COLLECTION_RADIUS && 
            p.y < i.y + i.height + COLLECTION_RADIUS && 
            p.y + p.height > i.y - COLLECTION_RADIUS) {
            
            state.items.splice(idx, 1);
            state.starsCollected++;
            createParticles(i.x, i.y, 4, '#fdcb6e', 'SPARKLE');
            audioService.playCollect();
        }
    });
    
    // Particles - CAPPED for performance (Reduced to 60)
    state.particles.forEach(pt => { 
        pt.x += pt.vx; 
        pt.y += pt.vy; 
        if (pt.type === 'MAGIC_PUFF') {
            pt.size *= 0.9; // Shrink
        }
        if (pt.type === 'PETAL') {
             pt.x += Math.sin(state.frameCount * 0.05 + pt.y * 0.01) * 0.5; // Swaying
        } else if (pt.type === 'BUBBLE') {
             pt.x += Math.sin(state.frameCount * 0.1 + pt.y * 0.02) * 0.3;
        } else if (pt.type === 'LANTERN_FLOAT' || pt.type === 'LUMERION_GLOW') {
             pt.vy = -0.5; // Slowly float up
             pt.x += Math.sin(state.frameCount * 0.05 + pt.y * 0.02) * 0.2;
        } else if (pt.type === 'HEART') {
             pt.y -= 0.5; // Float up
             pt.size *= 0.98; // Fade/Shrink
        }
        pt.life -= 0.05; 
    });
    
    if (state.particles.length > 60) {
        state.particles = state.particles.slice(state.particles.length - 60);
    }
    state.particles = state.particles.filter(pt => pt.life > 0);

    state.frameCount++;
    
    // Spawning Logic (Updated for ZONE SPECIFIC OBSTACLES)
    const lastPlatform = state.platforms[state.platforms.length - 1];
    if (lastPlatform && (width - (lastPlatform.x + lastPlatform.width)) > 0) {
         const minGap = 90 + (state.speed * 4);
         const maxGap = 220 + (state.speed * 8);
         const gap = Math.random() * (maxGap - minGap) + minGap;
         
         const minH = Math.max(height - 400, lastPlatform.y - 120);
         const maxH = Math.min(height - 150, lastPlatform.y + 120);
         const y = Math.random() * (maxH - minH) + minH;
         const w = Math.random() * 200 + 150;

         // Moving Platform Chance (30%)
         const moveRoll = Math.random();
         let moveType = 'STATIC';
         let vy = 0;
         let minY = 0;
         let maxY = 0;

         if (w > 180 && moveRoll > 0.7) {
             moveType = Math.random() > 0.5 ? 'VERTICAL' : 'HORIZONTAL';
             if (moveType === 'VERTICAL') {
                 vy = 1.5;
                 minY = y - 50;
                 maxY = y + 50;
             }
             // Horizontal doesn't need extra params, handled in update
         }

         state.platforms.push({ 
             x: width + gap, y: y, width: w, height: 30, 
             moveType, vy, minY, maxY,
             moveTimer: Math.random() * Math.PI * 2 // Random phase
         });
         
         // Spawn Star
         if (Math.random() > 0.4) {
             state.items.push({ x: width + gap + w/2, y: y - 60, width: 24, height: 24 });
         }
         
         // Spawn Obstacle (ZONE AWARE)
         if (Math.random() > 0.4 && w > 180) {
             let types = [ObstacleType.CHIMNEY]; // Default

             if (state.zone === 'BEIJING') {
                 types = [ObstacleType.CHIMNEY, ObstacleType.ANTENNA];
             } else if (state.zone === 'TOKYO') {
                 types = [ObstacleType.NEON_SIGN, ObstacleType.DRONE, ObstacleType.BILLBOARD, ObstacleType.LASER];
             } else if (state.zone === 'NEW_YORK') {
                 types = [ObstacleType.AC_UNIT, ObstacleType.VENT, ObstacleType.BIRD, ObstacleType.BILLBOARD, ObstacleType.TRAFFIC_CONE];
             } else if (state.zone === 'MOSCOW') {
                 types = [ObstacleType.SPIKE, ObstacleType.CHIMNEY];
             } else if (state.zone === 'LONDON') {
                 types = [ObstacleType.CHIMNEY, ObstacleType.ANTENNA, ObstacleType.GARGOYLE];
             } else if (state.zone === 'PARIS') {
                 types = [ObstacleType.VENT, ObstacleType.BIRD, ObstacleType.GARGOYLE];
             } else if (state.zone === 'RIO') {
                 types = [ObstacleType.MACAW, ObstacleType.LANTERN, ObstacleType.WIRE];
             } else if (state.zone === 'CAIRO') {
                 types = [ObstacleType.SCORPION, ObstacleType.CRESCENT_LANTERN, ObstacleType.SANDSTORM];
             } else if (state.zone === 'LUMERION') {
                 types = [ObstacleType.LEAF_SPIRIT, ObstacleType.SPORE, ObstacleType.LIGHT_VINE];
             } else if (state.zone === 'CELESTIAL') {
                 types = [ObstacleType.GOLDEN_GUARDIAN, ObstacleType.CELESTIAL_RING, ObstacleType.LIGHT_ARROW, ObstacleType.LASER];
             }
             
             const type = types[Math.floor(Math.random() * types.length)];
             
             // Obstacle Y adjust
             let obsY = y - 40;
             let obsW = 30;
             let obsH = 40;

             if (type === ObstacleType.DRONE || type === ObstacleType.BIRD || type === ObstacleType.MACAW || type === ObstacleType.LEAF_SPIRIT || type === ObstacleType.GOLDEN_GUARDIAN) {
                 obsY = y - 100 - Math.random() * 50; // Fly high
                 obsW = 40; obsH = 20;
             } else if (type === ObstacleType.LANTERN || type === ObstacleType.CRESCENT_LANTERN || type === ObstacleType.CELESTIAL_RING) {
                 obsY = y - 150 + Math.random() * 100; // Floating
                 obsW = 25; obsH = 35;
             } else if (type === ObstacleType.SPIKE || type === ObstacleType.TRAFFIC_CONE || type === ObstacleType.SPORE) {
                 obsY = y - 20; obsW = 40; obsH = 20;
             } else if (type === ObstacleType.BILLBOARD) {
                 obsY = y - 60; obsW = 80; obsH = 60;
             } else if (type === ObstacleType.SATELLITE || type === ObstacleType.GARGOYLE) {
                 obsY = y - 30; obsW = 30; obsH = 30;
             } else if (type === ObstacleType.WIRE) {
                 obsY = y - 50; obsW = 60; obsH = 20;
             } else if (type === ObstacleType.SCORPION) {
                 obsY = y - 15; obsW = 30; obsH = 15; // Small & low
             } else if (type === ObstacleType.SANDSTORM || type === ObstacleType.LIGHT_VINE || type === ObstacleType.LIGHT_ARROW || type === ObstacleType.LASER) {
                 obsY = y - 80; obsW = 20; obsH = 80; // Vertical hazards
             }

             const obstacle: any = { x: width + gap + w/2 + 60, y: obsY, width: obsW, height: obsH, type };
             if (type === ObstacleType.LASER) {
                 obstacle.active = true;
                 obstacle.timer = 0;
             }
             if (type === ObstacleType.DRONE || type === ObstacleType.GOLDEN_GUARDIAN) {
                 obstacle.baseY = obsY;
                 obstacle.movePattern = Math.random() > 0.5 ? 'SINE' : 'CIRCLE';
                 obstacle.timer = Math.random() * Math.PI * 2;
             }
             state.obstacles.push(obstacle);
         }
    }
    
    // Cleanup
    state.platforms = state.platforms.filter(p => p.x + p.width > -200);
    state.obstacles = state.obstacles.filter(o => o.x > -200);
    state.items = state.items.filter(i => i.x > -200);
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const state = gameState.current;
    const zoneConfig = ZONE_CONFIGS[state.zone];
    const skin = activeSkinRef.current;
    const p = state.player;
    const t = state.frameCount;

    ctx.clearRect(0, 0, width, height);

    // 1. Magic Sky Gradient
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, zoneConfig.skyColors[0]);
    grad.addColorStop(1, zoneConfig.skyColors[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // RIO: Carnival Flash Effect (Randomly light up sky)
    if (state.zone === 'RIO' && Math.random() > 0.97) {
        const flashColor = Math.random() > 0.5 ? 'rgba(46, 204, 113, 0.2)' : 'rgba(241, 196, 15, 0.2)';
        ctx.fillStyle = flashColor;
        ctx.fillRect(0, 0, width, height);
    }

    // Stars & Ambient Particles
    ctx.fillStyle = "white";
    state.bgLayers.stars.forEach(s => {
        ctx.globalAlpha = Math.random() * 0.6 + 0.2;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.s, 0, Math.PI*2); ctx.fill();
    });
    ctx.globalAlpha = 1.0;

    // Moon / Light Source
    const moonGrad = ctx.createRadialGradient(width - 100, 100, 10, width-100, 100, 150);
    if (state.zone === 'LUMERION') {
        // Greenish moon
        moonGrad.addColorStop(0, 'rgba(105, 240, 174, 0.4)');
        moonGrad.addColorStop(1, 'rgba(105, 240, 174, 0)');
    } else if (state.zone === 'CELESTIAL') {
        // Bright Golden Sun
        moonGrad.addColorStop(0, 'rgba(253, 203, 110, 0.6)');
        moonGrad.addColorStop(1, 'rgba(253, 203, 110, 0)');
    } else {
        moonGrad.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
        moonGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    }
    ctx.fillStyle = moonGrad;
    ctx.fillRect(0, 0, width, 400);

    // 2. Parallax City Layers
    const drawLayer = (layer: any[], color: string, detailColor: string) => {
        ctx.fillStyle = color;
        layer.forEach(b => {
            // Main Building Block (Except for landmarks or LUMERION trees)
            if ((state.zone !== 'RIO' && state.zone !== 'CAIRO' && state.zone !== 'LUMERION' && state.zone !== 'CELESTIAL') || b.type !== 'LANDMARK') {
                if (state.zone === 'LUMERION') {
                    // Draw Tree Trunks instead of buildings
                    ctx.beginPath();
                    // Wide base, slightly narrower top
                    ctx.moveTo(b.x, height);
                    ctx.lineTo(b.x + b.w * 0.2, height - b.h); // Left trunk edge
                    ctx.lineTo(b.x + b.w * 0.8, height - b.h); // Right trunk edge
                    ctx.lineTo(b.x + b.w, height);
                    ctx.fill();
                    
                    // Bioluminescent Veins
                    if (b.decoration > 0.5) {
                        ctx.strokeStyle = '#69f0ae';
                        ctx.globalAlpha = 0.3;
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        ctx.moveTo(b.x + b.w*0.5, height);
                        ctx.quadraticCurveTo(b.x + b.w*0.4, height - b.h/2, b.x + b.w*0.5, height - b.h);
                        ctx.stroke();
                        ctx.globalAlpha = 1.0;
                        ctx.fillStyle = color; // Restore
                    }
                } else if (state.zone === 'CELESTIAL') {
                    // Floating Temples / Clouds
                    ctx.beginPath();
                    if (b.decoration > 0.5) {
                        // Temple Column
                        ctx.fillRect(b.x + b.w * 0.2, height - b.h, b.w * 0.6, b.h);
                        // Triangle Roof
                        ctx.beginPath();
                        ctx.moveTo(b.x, height - b.h);
                        ctx.lineTo(b.x + b.w/2, height - b.h - 40);
                        ctx.lineTo(b.x + b.w, height - b.h);
                        ctx.fill();
                    } else {
                        // Clouds
                        ctx.beginPath();
                        ctx.arc(b.x, height - b.h/2, b.w/2, 0, Math.PI * 2);
                        ctx.arc(b.x + b.w/2, height - b.h/2 - 20, b.w/2, 0, Math.PI * 2);
                        ctx.arc(b.x + b.w, height - b.h/2, b.w/2, 0, Math.PI * 2);
                        ctx.fill();
                    }
                } else {
                    ctx.fillRect(b.x, height - b.h, b.w, b.h);
                }
            }
            
            // --- CITY SPECIFIC SILHOUETTES ---
            if (b.type === 'LANDMARK') {
                if (state.zone === 'MOSCOW') {
                    // Onion Dome shape
                    ctx.beginPath(); 
                    ctx.arc(b.x + b.w/2, height - b.h, b.w/3, Math.PI, 0); 
                    ctx.moveTo(b.x + b.w/2, height - b.h - b.w/3);
                    ctx.lineTo(b.x + b.w/2, height - b.h - b.w/2);
                    ctx.fill();
                } else if (state.zone === 'LONDON') {
                    // Clock Tower top
                    ctx.fillRect(b.x + 10, height - b.h - 40, b.w - 20, 40);
                    ctx.beginPath(); ctx.arc(b.x + b.w/2, height - b.h - 15, 12, 0, Math.PI*2); ctx.fill();
                    // Clock face details
                    ctx.fillStyle = '#f1c40f';
                    ctx.beginPath(); ctx.arc(b.x + b.w/2, height - b.h - 15, 8, 0, Math.PI*2); ctx.fill();
                    ctx.fillStyle = color; // Restore
                } else if (state.zone === 'BEIJING') {
                    // Pagoda roof flared
                    ctx.beginPath();
                    ctx.moveTo(b.x - 10, height - b.h);
                    ctx.lineTo(b.x + b.w + 10, height - b.h);
                    ctx.lineTo(b.x + b.w - 10, height - b.h - 15);
                    ctx.lineTo(b.x + 10, height - b.h - 15);
                    ctx.fill();
                } else if (state.zone === 'NEW_YORK') {
                    // Spire
                    ctx.fillRect(b.x + b.w/2 - 2, height - b.h - 50, 4, 50);
                } else if (state.zone === 'TOKYO') {
                    // Neon Signs (vertical)
                    ctx.fillStyle = zoneConfig.neonColors[0];
                    ctx.fillRect(b.x + 5, height - b.h + 20, 10, 40);
                    ctx.fillStyle = color;
                } else if (state.zone === 'PARIS') {
                    // Eiffel Spire simulation
                    ctx.beginPath();
                    ctx.moveTo(b.x + b.w/2 - 15, height - b.h);
                    ctx.lineTo(b.x + b.w/2 + 15, height - b.h);
                    ctx.lineTo(b.x + b.w/2, height - b.h - 80);
                    ctx.fill();
                } else if (state.zone === 'RIO') {
                    // Sugarloaf Mountain / Christ Silhouette
                    ctx.beginPath();
                    // Hill shape
                    ctx.moveTo(b.x, height);
                    ctx.quadraticCurveTo(b.x + b.w/2, height - b.h, b.x + b.w, height);
                    ctx.fill();
                    
                    // Statue Silhouette on top
                    const topX = b.x + b.w/2;
                    const topY = height - b.h + 20; // Slightly down from peak
                    ctx.fillRect(topX - 3, topY - 20, 6, 20); // Body
                    ctx.fillRect(topX - 12, topY - 16, 24, 4); // Arms
                } else if (state.zone === 'CAIRO') {
                    // Pyramids
                    ctx.beginPath();
                    ctx.moveTo(b.x, height);
                    ctx.lineTo(b.x + b.w/2, height - b.h);
                    ctx.lineTo(b.x + b.w, height);
                    ctx.fill();
                    
                    // Sphinx logic (simplified)
                    if (Math.random() > 0.8) {
                        const sX = b.x + b.w + 20;
                        const sY = height;
                        // Body
                        ctx.fillRect(sX, sY - 30, 60, 30);
                        // Head
                        ctx.beginPath(); ctx.arc(sX + 50, sY - 40, 15, 0, Math.PI*2); ctx.fill();
                    }
                } else if (state.zone === 'CELESTIAL') {
                    // Giant Throne
                    ctx.beginPath();
                    const throneX = b.x + b.w/2;
                    const throneY = height - b.h;
                    // Back
                    ctx.moveTo(throneX - 30, throneY);
                    ctx.lineTo(throneX - 40, throneY - 100); // Tall back
                    ctx.lineTo(throneX + 40, throneY - 100);
                    ctx.lineTo(throneX + 30, throneY);
                    // Arms
                    ctx.rect(throneX - 40, throneY - 40, 10, 40);
                    ctx.rect(throneX + 30, throneY - 40, 10, 40);
                    ctx.fill();
                }
            }

            // Windows (Skip for RIO hills, Cairo pyramids, Lumerion trees, Celestial)
            if (b.windows && state.zone !== 'RIO' && state.zone !== 'CAIRO' && state.zone !== 'LUMERION' && state.zone !== 'CELESTIAL') {
                ctx.fillStyle = detailColor;
                ctx.globalAlpha = 0.6;
                for(let wy = height - b.h + 20; wy < height - 20; wy+=40) {
                    if ((b.x + wy) % 7 !== 0) ctx.fillRect(b.x + 10, wy, 12, 18);
                    if ((b.x + wy) % 5 === 0) ctx.fillRect(b.x + b.w - 24, wy, 12, 18);
                }
                ctx.globalAlpha = 1.0;
                ctx.fillStyle = color;
            }
            
            // RIO Favela Lights (Scattered dots on hills)
            if (state.zone === 'RIO' && b.type !== 'LANDMARK') {
                 ctx.fillStyle = '#f1c40f';
                 ctx.globalAlpha = 0.7;
                 for(let i=0; i<5; i++) {
                     const lx = b.x + Math.random() * b.w;
                     const ly = height - Math.random() * b.h;
                     ctx.fillRect(lx, ly, 3, 3);
                 }
                 ctx.globalAlpha = 1.0;
                 ctx.fillStyle = color;
            }

            // Spring Decorations (Flowers on buildings)
            if (season === 'SPRING' && b.decoration > 0.4 && state.zone !== 'RIO' && state.zone !== 'CAIRO' && state.zone !== 'LUMERION' && state.zone !== 'CELESTIAL') {
                 // Stems
                 ctx.fillStyle = '#00b894';
                 ctx.fillRect(b.x + 5, height - b.h + 10, 2, 4);
                 // Bud/Flower
                 ctx.fillStyle = b.decoration > 0.7 ? '#fd79a8' : '#fff'; // Pink or White buds
                 ctx.beginPath(); ctx.arc(b.x + 6, height - b.h + 10, 3, 0, Math.PI*2); ctx.fill();

                if (b.decoration > 0.8) {
                    ctx.fillStyle = '#fd79a8';
                    ctx.beginPath(); ctx.arc(b.x + b.w - 10, height - b.h + 30, 3, 0, Math.PI*2); ctx.fill();
                }
            }
        });
    };

    drawLayer(state.bgLayers.farCity, zoneConfig.bgFarColor, zoneConfig.windowColor);
    drawLayer(state.bgLayers.midCity, zoneConfig.bgMidColor, zoneConfig.windowColor);

    // 3. Detailed Rooftops (STYLE PER ZONE)
    state.platforms.forEach(plat => {
        // Main Block
        ctx.fillStyle = zoneConfig.bgNearColor;
        ctx.fillRect(plat.x, plat.y, plat.width, 500);
        
        // Rim/Edge
        ctx.fillStyle = '#2f3542';
        ctx.fillRect(plat.x, plat.y, plat.width, 14);
        
        // Moving platform rail/indicator
        if (plat.moveType === 'VERTICAL') {
            ctx.fillStyle = '#bdc3c7';
            ctx.fillRect(plat.x + 5, plat.y + 5, plat.width - 10, 4);
            // Arrow
            ctx.beginPath(); ctx.moveTo(plat.x + plat.width/2, plat.y - 5); ctx.lineTo(plat.x+plat.width/2 - 5, plat.y); ctx.lineTo(plat.x+plat.width/2+5, plat.y); ctx.fill();
        } else if (plat.moveType === 'HORIZONTAL') {
            ctx.fillStyle = '#bdc3c7';
            ctx.fillRect(plat.x + 5, plat.y + 5, plat.width - 10, 4);
            // Double Arrow
            ctx.beginPath(); 
            // Left
            ctx.moveTo(plat.x + 20, plat.y + 7); ctx.lineTo(plat.x + 25, plat.y + 2); ctx.lineTo(plat.x + 25, plat.y + 12); 
            // Right
            ctx.moveTo(plat.x + plat.width - 20, plat.y + 7); ctx.lineTo(plat.x + plat.width - 25, plat.y + 2); ctx.lineTo(plat.x + plat.width - 25, plat.y + 12); 
            ctx.fill();
        }

        // Styles
        if (state.zone === 'TOKYO') {
            // Neon rim
            ctx.fillStyle = zoneConfig.neonColors[0];
            ctx.fillRect(plat.x, plat.y + 14, plat.width, 3);
        } else if (state.zone === 'BEIJING') {
            // Red railing hint
            ctx.fillStyle = '#c0392b';
            for(let i=10; i<plat.width; i+=40) ctx.fillRect(plat.x + i, plat.y - 5, 5, 5);
        } else if (state.zone === 'MOSCOW') {
            // Snow cap
            ctx.fillStyle = '#dfe6e9';
            ctx.beginPath(); ctx.roundRect(plat.x, plat.y - 5, plat.width, 10, 5); ctx.fill();
        } else if (state.zone === 'PARIS') {
            // Sloped edge hint
            ctx.fillStyle = '#2f3640';
            ctx.beginPath(); ctx.moveTo(plat.x, plat.y); ctx.lineTo(plat.x+10, plat.y-10); ctx.lineTo(plat.x+plat.width, plat.y-10); ctx.lineTo(plat.x+plat.width, plat.y); ctx.fill();
        } else if (state.zone === 'RIO') {
            // Colorful Favela patches
            for(let i=0; i<plat.width; i+=30) {
                ctx.fillStyle = ['#e67e22', '#2ecc71', '#3498db', '#f1c40f'][i % 4];
                ctx.fillRect(plat.x + i, plat.y + 14, 28, 20);
            }
            // Clotheslines
            if (plat.width > 100) {
                ctx.strokeStyle = '#ecf0f1'; ctx.lineWidth = 1;
                ctx.beginPath(); ctx.moveTo(plat.x + 10, plat.y - 20); ctx.quadraticCurveTo(plat.x + plat.width/2, plat.y - 10, plat.x + plat.width - 10, plat.y - 20); ctx.stroke();
                // Clothes
                ctx.fillStyle = 'white';
                ctx.fillRect(plat.x + 40, plat.y - 15, 8, 10);
                ctx.fillStyle = 'cyan';
                ctx.fillRect(plat.x + 80, plat.y - 14, 8, 8);
            }
        } else if (state.zone === 'CAIRO') {
            // Clay Pots
            ctx.fillStyle = '#d35400';
            ctx.beginPath(); ctx.rect(plat.x + 20, plat.y - 10, 10, 10); ctx.fill();
            ctx.beginPath(); ctx.rect(plat.x + plat.width - 30, plat.y - 12, 12, 12); ctx.fill();
            // Awning
            if (plat.width > 120) {
                ctx.fillStyle = '#c0392b';
                ctx.beginPath(); ctx.moveTo(plat.x + 40, plat.y - 20); ctx.lineTo(plat.x + 80, plat.y); ctx.lineTo(plat.x + 40, plat.y); ctx.fill();
            }
        } else if (state.zone === 'LUMERION') {
            // Intertwined Roots Texture
            ctx.fillStyle = '#4e342e'; // Darker brown lines
            for(let i=0; i<plat.width; i+=20) {
                ctx.beginPath(); 
                ctx.moveTo(plat.x + i, plat.y); 
                ctx.quadraticCurveTo(plat.x + i + 10, plat.y + 20, plat.x + i, plat.y + 40);
                ctx.stroke();
            }
            // Glowing Mushrooms
            for(let i=10; i<plat.width; i+=60) {
                ctx.fillStyle = '#d500f9'; // Purple Cap
                ctx.beginPath(); ctx.arc(plat.x + i, plat.y, 6, Math.PI, 0); ctx.fill();
                ctx.fillStyle = '#fff'; // Spots
                ctx.beginPath(); ctx.arc(plat.x + i, plat.y - 3, 1.5, 0, Math.PI*2); ctx.fill();
            }
        } else if (state.zone === 'CELESTIAL') {
            // White Marble and Gold
            ctx.fillStyle = '#f1c40f'; // Gold Rim
            ctx.fillRect(plat.x, plat.y, plat.width, 10);
            
            // Runes
            ctx.fillStyle = '#dff9fb';
            for(let i=20; i<plat.width-20; i+=40) {
                ctx.fillRect(plat.x + i, plat.y + 20, 10, 10);
            }
        }
        
        // Side details (vents/pipes) - Skip for RIO, CAIRO, LUMERION, CELESTIAL
        if (state.zone !== 'RIO' && state.zone !== 'CAIRO' && state.zone !== 'LUMERION' && state.zone !== 'CELESTIAL') {
            ctx.fillStyle = '#1e272e';
            for(let i=30; i<plat.width; i+=80) {
                ctx.fillRect(plat.x + i, plat.y + 30, 40, 12);
            }
        }

        // SPRING Grass
        if (season === 'SPRING' && state.zone !== 'CAIRO' && state.zone !== 'LUMERION' && state.zone !== 'CELESTIAL') {
            ctx.fillStyle = '#2ecc71'; 
            for(let i=0; i<plat.width; i+=15) {
                const grassH = 4 + (i % 3) * 2; 
                ctx.fillRect(plat.x + i, plat.y - grassH, 2, grassH);
            }
        }
    });

    // 4. Obstacles (Stylized)
    state.obstacles.forEach(o => {
        ctx.save();
        // DANGER GLOW
        ctx.shadowColor = 'rgba(255, 50, 50, 0.8)';
        ctx.shadowBlur = 12;
        
        // Default style
        ctx.fillStyle = '#57606f';
        ctx.strokeStyle = 'rgba(255, 50, 50, 0.8)';
        ctx.lineWidth = 2;
        
        if (o.type === ObstacleType.ANTENNA) {
            ctx.strokeStyle = '#bdc3c7'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(o.x+15, o.y+40); ctx.lineTo(o.x+15, o.y); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(o.x+15, o.y); ctx.lineTo(o.x+5, o.y-10); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(o.x+15, o.y); ctx.lineTo(o.x+25, o.y-10); ctx.stroke();
            
            if (Math.floor(Date.now() / 500) % 2 === 0) {
                ctx.beginPath(); ctx.arc(o.x+15, o.y, 3, 0, Math.PI*2); ctx.fillStyle='red'; ctx.fill();
            }
        } else if (o.type === ObstacleType.DRONE || o.type === ObstacleType.GOLDEN_GUARDIAN) {
             const hoverY = Math.sin(t * 0.1) * 5;
             ctx.fillStyle = o.type === ObstacleType.GOLDEN_GUARDIAN ? '#f1c40f' : '#2d3436';
             if (o.type === ObstacleType.GOLDEN_GUARDIAN) {
                 ctx.shadowColor = '#f1c40f'; ctx.shadowBlur = 10;
                 ctx.beginPath(); ctx.arc(o.x + o.width/2, o.y + o.height/2 + hoverY, 10, 0, Math.PI*2); ctx.fill();
                 ctx.shadowBlur = 0;
                 // Wings
                 ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
                 ctx.beginPath(); ctx.moveTo(o.x, o.y + o.height/2 + hoverY); ctx.lineTo(o.x-10, o.y + hoverY - 5); ctx.stroke();
                 ctx.beginPath(); ctx.moveTo(o.x+o.width, o.y + o.height/2 + hoverY); ctx.lineTo(o.x+o.width+10, o.y + hoverY - 5); ctx.stroke();
             } else {
                 ctx.fillRect(o.x, o.y + hoverY, o.width, o.height/2);
                 
                 // Red Outline for Drone
                 ctx.strokeStyle = 'rgba(255, 50, 50, 0.8)';
                 ctx.strokeRect(o.x, o.y + hoverY, o.width, o.height/2);

                 ctx.fillStyle = zoneConfig.neonColors[1] || '#00d2d3';
                 ctx.fillRect(o.x - 5, o.y + hoverY - 2, 15, 4);
                 ctx.fillRect(o.x + o.width - 10, o.y + hoverY - 2, 15, 4);
                 ctx.fillStyle = 'red';
                 ctx.fillRect(o.x + o.width/2 - 2, o.y + hoverY + 2, 4, 4);
             }

        } else if (o.type === ObstacleType.LASER) {
             // Emitters
             ctx.fillStyle = '#2d3436';
             ctx.fillRect(o.x, o.y, o.width, 10); 
             ctx.fillRect(o.x, o.y + o.height - 10, o.width, 10); 
             
             // Outline emitters
             ctx.strokeStyle = 'rgba(255, 50, 50, 0.6)';
             ctx.strokeRect(o.x, o.y, o.width, 10);
             ctx.strokeRect(o.x, o.y + o.height - 10, o.width, 10);
             
             if (o.active) {
                 // Beam
                 ctx.fillStyle = '#e74c3c'; 
                 ctx.shadowColor = '#ff7675'; ctx.shadowBlur = 15;
                 ctx.fillRect(o.x + 8, o.y + 10, 4, o.height - 20);
                 ctx.shadowBlur = 0;
                 
                 ctx.fillStyle = `rgba(255, 0, 0, ${0.5 + Math.sin(t * 0.2) * 0.3})`;
                 ctx.fillRect(o.x + 6, o.y + 10, 8, o.height - 20);
             } else {
                 if (o.timer > 100 && o.timer % 10 < 5) {
                     ctx.fillStyle = 'rgba(255,0,0,0.3)';
                     ctx.fillRect(o.x + 8, o.y + 10, 4, o.height - 20);
                 }
             }

        } else if (o.type === ObstacleType.BIRD || o.type === ObstacleType.MACAW) {
             const flap = Math.sin(t * 0.3) * 5;
             ctx.lineWidth = 2; 
             ctx.strokeStyle = o.type === ObstacleType.MACAW ? '#e74c3c' : '#2d3436';
             
             if (o.type === ObstacleType.MACAW) {
                 ctx.fillStyle = '#e74c3c'; 
                 ctx.beginPath(); ctx.ellipse(o.x+10, o.y+10+flap, 10, 5, 0, 0, Math.PI*2); ctx.fill();
                 // Red Outline
                 ctx.strokeStyle = 'rgba(255, 50, 50, 0.8)'; ctx.stroke();
                 
                 ctx.fillStyle = '#f1c40f';
                 ctx.beginPath(); ctx.moveTo(o.x+10, o.y+10+flap); ctx.lineTo(o.x+25, o.y-5+flap); ctx.lineTo(o.x+15, o.y+10+flap); ctx.fill();
             } else {
                 ctx.beginPath();
                 ctx.moveTo(o.x, o.y + 10 + flap);
                 ctx.lineTo(o.x + 10, o.y + 10);
                 ctx.lineTo(o.x + 20, o.y + 10 + flap);
                 ctx.stroke();
             }

        } else if (o.type === ObstacleType.NEON_SIGN) {
             ctx.fillStyle = zoneConfig.neonColors[1] || '#ff0097';
             ctx.fillRect(o.x, o.y, 4, o.height);
             ctx.fillRect(o.x + o.width - 4, o.y, 4, o.height);
             ctx.fillStyle = 'rgba(255,255,255,0.2)';
             ctx.fillRect(o.x + 4, o.y + 4, o.width - 8, o.height - 8);
             // Outline
             ctx.strokeStyle = 'rgba(255, 50, 50, 0.8)';
             ctx.strokeRect(o.x, o.y, o.width, o.height);
             
        } else if (o.type === ObstacleType.SPIKE) {
             ctx.fillStyle = '#dfe6e9';
             ctx.beginPath();
             ctx.moveTo(o.x, o.y + o.height);
             ctx.lineTo(o.x + o.width/2, o.y);
             ctx.lineTo(o.x + o.width, o.y + o.height);
             ctx.fill();
             // Outline
             ctx.strokeStyle = 'rgba(255, 50, 50, 0.8)'; ctx.stroke();

        } else if (o.type === ObstacleType.TRAFFIC_CONE) {
             ctx.fillStyle = '#e67e22';
             ctx.beginPath();
             ctx.moveTo(o.x + 5, o.y + o.height);
             ctx.lineTo(o.x + o.width/2, o.y);
             ctx.lineTo(o.x + o.width - 5, o.y + o.height);
             ctx.fill();
             // Outline
             ctx.strokeStyle = 'rgba(255, 50, 50, 0.8)'; ctx.stroke();
             
             ctx.fillStyle = 'white';
             ctx.fillRect(o.x + 12, o.y + 15, 16, 5);

        } else if (o.type === ObstacleType.BILLBOARD) {
             ctx.fillStyle = '#2c3e50';
             ctx.fillRect(o.x + 10, o.y + 30, 10, 30); 
             ctx.fillRect(o.x + o.width - 20, o.y + 30, 10, 30); 
             ctx.fillStyle = '#ecf0f1'; 
             ctx.fillRect(o.x, o.y, o.width, 30);
             // Outline
             ctx.strokeStyle = 'rgba(255, 50, 50, 0.8)';
             ctx.strokeRect(o.x, o.y, o.width, 30);
             
             ctx.fillStyle = zoneConfig.neonColors[0] || '#0984e3'; 
             ctx.fillRect(o.x + 5, o.y + 5, o.width - 10, 20);

        } else if (o.type === ObstacleType.GARGOYLE) {
             ctx.fillStyle = '#636e72';
             ctx.fillRect(o.x, o.y + 20, o.width, 10);
             ctx.beginPath(); ctx.arc(o.x + 15, o.y + 10, 10, Math.PI, 0); ctx.fill();
             // Outline
             ctx.strokeStyle = 'rgba(255, 50, 50, 0.8)'; ctx.stroke();
             
             ctx.beginPath();
             ctx.moveTo(o.x + 5, o.y + 15); ctx.lineTo(o.x - 5, o.y); ctx.stroke();
             ctx.moveTo(o.x + 25, o.y + 15); ctx.lineTo(o.x + 35, o.y); ctx.stroke();

        } else if (o.type === ObstacleType.SATELLITE) {
             ctx.strokeStyle = 'rgba(255, 50, 50, 0.8)'; ctx.lineWidth = 2;
             ctx.beginPath(); ctx.arc(o.x + 15, o.y + 15, 12, 0, Math.PI, true); ctx.stroke();
             ctx.beginPath(); ctx.moveTo(o.x + 15, o.y + 15); ctx.lineTo(o.x + 25, o.y - 5); ctx.stroke();
             ctx.beginPath(); ctx.moveTo(o.x + 15, o.y + 15); ctx.lineTo(o.x + 15, o.y + 30); ctx.stroke();

        } else if (o.type === ObstacleType.LANTERN || o.type === ObstacleType.CRESCENT_LANTERN) {
             ctx.fillStyle = '#e67e22';
             
             if (o.type === ObstacleType.CRESCENT_LANTERN) {
                 ctx.beginPath();
                 ctx.arc(o.x + 15, o.y + 15, 12, 0, Math.PI * 2);
                 ctx.globalCompositeOperation = 'destination-out';
                 ctx.arc(o.x + 10, o.y + 10, 10, 0, Math.PI * 2);
                 ctx.globalCompositeOperation = 'source-over';
                 ctx.fill();
             } else {
                 ctx.beginPath(); ctx.ellipse(o.x + o.width/2, o.y + o.height/2, o.width/2, o.height/2, 0, 0, Math.PI*2); ctx.fill();
                 ctx.fillStyle = '#f1c40f';
                 ctx.fillRect(o.x + o.width/2 - 2, o.y + o.height - 10, 4, 4);
             }
             // Outline
             ctx.strokeStyle = 'rgba(255, 50, 50, 0.8)'; ctx.stroke();

        } else if (o.type === ObstacleType.WIRE) {
             ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 2;
             ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.quadraticCurveTo(o.x + o.width/2, o.y + 20, o.x + o.width, o.y); ctx.stroke();
             
             for(let i=10; i<o.width; i+=15) {
                 ctx.fillStyle = i % 30 === 0 ? '#e74c3c' : '#f1c40f';
                 ctx.beginPath(); ctx.arc(o.x + i, o.y + 10 + (i > o.width/2 ? o.width - i : i)/3, 3, 0, Math.PI*2); ctx.fill();
             }

        } else if (o.type === ObstacleType.SCORPION) {
             ctx.fillStyle = '#000'; 
             ctx.beginPath(); ctx.ellipse(o.x + 15, o.y + 10, 10, 5, 0, 0, Math.PI*2); ctx.fill();
             ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
             ctx.beginPath(); ctx.moveTo(o.x + 25, o.y + 10); ctx.quadraticCurveTo(o.x + 35, o.y - 10, o.x + 20, o.y - 15); ctx.stroke();
             
             // Outline
             ctx.strokeStyle = 'rgba(255, 50, 50, 0.8)'; 
             ctx.beginPath(); ctx.ellipse(o.x + 15, o.y + 10, 10, 5, 0, 0, Math.PI*2); ctx.stroke();

        } else if (o.type === ObstacleType.SANDSTORM) {
             ctx.fillStyle = '#d35400';
             ctx.globalAlpha = 0.5;
             const swirlX = Math.sin(t * 0.2) * 5;
             ctx.beginPath();
             ctx.moveTo(o.x + 10 + swirlX, o.y + o.height);
             ctx.lineTo(o.x + o.width - 10 - swirlX, o.y + o.height);
             ctx.lineTo(o.x + o.width, o.y);
             ctx.lineTo(o.x, o.y);
             ctx.fill();
             ctx.globalAlpha = 1.0;
             // Outline
             ctx.strokeStyle = 'rgba(255, 50, 50, 0.8)'; ctx.stroke();

        } else if (o.type === ObstacleType.LEAF_SPIRIT) {
             const floatY = Math.sin(t * 0.1) * 8;
             ctx.fillStyle = '#69f0ae';
             ctx.globalAlpha = 0.8;
             ctx.beginPath();
             ctx.arc(o.x + o.width/2, o.y + floatY + o.height/2, 10, 0, Math.PI*2);
             ctx.fill();
             ctx.beginPath(); ctx.moveTo(o.x + o.width/2, o.y + floatY + o.height/2 + 5); ctx.lineTo(o.x + o.width/2 - 10, o.y + floatY + o.height); ctx.stroke();
             ctx.globalAlpha = 1.0;
             
             // Outline
             ctx.strokeStyle = 'rgba(255, 50, 50, 0.8)';
             ctx.beginPath(); ctx.arc(o.x + o.width/2, o.y + floatY + o.height/2, 10, 0, Math.PI*2); ctx.stroke();

        } else if (o.type === ObstacleType.SPORE) {
             const bounceY = Math.abs(Math.sin(t * 0.2)) * 15;
             ctx.fillStyle = '#d500f9';
             ctx.beginPath(); ctx.arc(o.x + o.width/2, o.y + o.height - bounceY, 8, 0, Math.PI*2); ctx.fill();
             // Outline
             ctx.strokeStyle = 'rgba(255, 50, 50, 0.8)'; ctx.stroke();

        } else if (o.type === ObstacleType.LIGHT_VINE) {
             ctx.strokeStyle = '#69f0ae'; ctx.lineWidth = 3;
             ctx.beginPath();
             ctx.moveTo(o.x + o.width/2, o.y);
             ctx.quadraticCurveTo(o.x + o.width/2 + 10, o.y + o.height/2, o.x + o.width/2, o.y + o.height);
             ctx.stroke();

        } else if (o.type === ObstacleType.CELESTIAL_RING) {
             ctx.strokeStyle = '#dff9fb'; ctx.lineWidth = 3;
             ctx.beginPath(); ctx.ellipse(o.x + o.width/2, o.y + o.height/2, 12, 18, t * 0.05, 0, Math.PI*2); ctx.stroke();

        } else if (o.type === ObstacleType.LIGHT_ARROW) {
             ctx.fillStyle = '#fff';
             ctx.beginPath(); 
             ctx.moveTo(o.x + o.width/2, o.y + o.height);
             ctx.lineTo(o.x, o.y);
             ctx.lineTo(o.x + o.width, o.y);
             ctx.fill();
             // Outline
             ctx.strokeStyle = 'rgba(255, 50, 50, 0.8)'; ctx.stroke();

        } else {
            // General Box
            ctx.fillStyle = '#7f8c8d';
            ctx.fillRect(o.x, o.y, o.width, o.height);
            
            // Outline
            ctx.strokeStyle = 'rgba(255, 50, 50, 0.8)';
            ctx.strokeRect(o.x, o.y, o.width, o.height);
            
            ctx.fillStyle = '#2c3e50';
            ctx.fillRect(o.x+4, o.y+8, o.width-8, 4); 
            ctx.fillRect(o.x+4, o.y+16, o.width-8, 4); 
        }
        
        ctx.restore();
    });

    // 5. Player Cat - GEOMETRY MATCHED TO MAIN MENU
    const tilt = Math.min(Math.max(p.dy * 0.05, -0.2), 0.2);

    ctx.save();
    ctx.translate(p.x + p.width/2, p.y + p.height);
    // Skew / Tilt
    ctx.rotate(tilt);
    ctx.scale(p.scaleX, p.scaleY);
    ctx.translate(0, -p.height); 
    
    // Effects Under
    if (skin.effectType === 'FIRE') { ctx.shadowBlur = 15; ctx.shadowColor = '#e17055'; }
    else if (skin.effectType === 'NEON' || skin.effectType === 'MAGIC') { ctx.shadowBlur = 15; ctx.shadowColor = skin.glowColor; }
    else if (skin.effectType === 'GHOST') { ctx.globalAlpha = 0.7; }

    // Celestial Aura
    if (state.zone === 'CELESTIAL') {
        ctx.shadowBlur = 20; ctx.shadowColor = 'rgba(255, 255, 255, 0.6)';
    }

    if (skin.rarity !== 'COMMON') { ctx.shadowBlur = 20; ctx.shadowColor = skin.glowColor; }

    // Tail
    ctx.strokeStyle = skin.color; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    // Idle Sway when grounded
    const tailWag = p.grounded ? Math.sin(t * 0.1 + p.earTwitchTimer * 0.5) * 10 : (p.dy < 0 ? 0 : 20);
    const tailBaseY = 20;
    // Enhanced tail drawing
    ctx.moveTo(10, tailBaseY); 
    // Bezier for smoother tail
    ctx.quadraticCurveTo(28 + tailWag, tailBaseY - 10, 28 + tailWag, tailBaseY - 10 - (p.dy * 0.5));
    ctx.stroke();

    // Body - Adjusted to roundRect(-20, -2, 40, 32, 12) for wider stubby look
    ctx.fillStyle = skin.color;
    ctx.beginPath(); ctx.roundRect(-20, -2, 40, 32, 12); ctx.fill();

    // Head - Adjusted to match Menu proportions
    ctx.beginPath(); ctx.roundRect(-22, -32, 44, 38, 14); ctx.fill();

    // Whiskers - Explicitly drawn
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    // Left
    ctx.beginPath(); ctx.moveTo(-22, -15); ctx.lineTo(-30, -18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-22, -10); ctx.lineTo(-30, -7); ctx.stroke();
    // Right
    ctx.beginPath(); ctx.moveTo(22, -15); ctx.lineTo(30, -18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(22, -10); ctx.lineTo(30, -7); ctx.stroke();

    // Ears - Rotated with Twitch
    const earLRot = -15 + (p.earTwitchTimer > 0 && Math.random() > 0.5 ? 10 : 0);
    const earRRot = 15 - (p.earTwitchTimer > 0 && Math.random() > 0.5 ? 10 : 0);

    ctx.save(); ctx.translate(-14, -32); ctx.rotate(earLRot * Math.PI/180);
    ctx.fillStyle = skin.color; ctx.beginPath(); ctx.roundRect(0, 0, 12, 14, 4); ctx.fill(); ctx.restore();
    
    ctx.save(); ctx.translate(14, -32); ctx.rotate(earRRot * Math.PI/180);
    ctx.fillStyle = skin.color; ctx.beginPath(); ctx.roundRect(-12, 0, 12, 14, 4); ctx.fill(); ctx.restore();

    // Eyes
    ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; 
    
    const drawEye = (x: number) => {
        ctx.fillStyle = 'white';
        let pupilColor = skin.eyeColor;

        if (skin.eyeType === 'ANGRY') {
            ctx.beginPath(); ctx.arc(x, -18, 5.5, 0, Math.PI, true); ctx.fill(); 
        } else if (skin.eyeType === 'HAPPY') {
            ctx.strokeStyle = 'white'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(x, -16, 4, Math.PI, 0); ctx.stroke();
            return;
        } else if (skin.eyeType === 'SUNGLASSES') {
             ctx.fillStyle = 'black'; ctx.fillRect(x - 6, -22, 12, 8); return;
        } else if (skin.eyeType === 'CYBORG') {
             if (x < 0) { ctx.beginPath(); ctx.arc(x, -18, 5.5, 0, Math.PI*2); ctx.fill(); } 
             else { ctx.fillStyle = 'red'; ctx.fillRect(x-4, -22, 8, 8); return; }
        } else {
            ctx.beginPath(); ctx.arc(x, -18, 5.5, 0, Math.PI*2); ctx.fill();
        }
        
        ctx.fillStyle = pupilColor;
        // Blink logic
        if (p.blinkTimer > 0) {
            ctx.fillStyle = skin.color; ctx.strokeStyle = skin.color; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(x-3, -18); ctx.lineTo(x+3, -18); ctx.stroke();
        } else {
             let eyeOffY = (!p.grounded && p.dy < 0) ? -2 : (!p.grounded && p.dy > 0 ? 1 : 0);
             // Look Down Reaction
             if (p.lookOffsetY !== 0) eyeOffY = p.lookOffsetY;

             if (skin.eyeType === 'KAWAII') {
                 ctx.beginPath(); ctx.arc(x, -18 + eyeOffY, 3.5, 0, Math.PI*2); ctx.fill();
                 ctx.fillStyle = 'white'; ctx.beginPath(); ctx.arc(x+1.5, -20 + eyeOffY, 1.5, 0, Math.PI*2); ctx.fill();
             } else {
                 ctx.beginPath(); ctx.arc(x, -18 + eyeOffY, 2.5, 0, Math.PI*2); ctx.fill();
             }
        }
    };
    
    // Random Blink
    if (Math.random() > 0.99 && p.blinkTimer <= 0) state.player.blinkTimer = 10;
    if (state.player.blinkTimer > 0) state.player.blinkTimer--;

    // D1na Heart Cheek
    if (skin.id === 'd1na') {
        ctx.fillStyle = '#ff4081';
        ctx.beginPath();
        const hx = 12, hy = -12;
        ctx.moveTo(hx, hy);
        ctx.bezierCurveTo(hx, hy-3, hx-4, hy-3, hx-4, hy);
        ctx.bezierCurveTo(hx-4, hy+3, hx, hy+5, hx, hy+5);
        ctx.bezierCurveTo(hx, hy+5, hx+4, hy+3, hx+4, hy);
        ctx.bezierCurveTo(hx+4, hy-3, hx, hy-3, hx, hy);
        ctx.fill();
    }

    drawEye(-8); drawEye(8);
    
    // Nose
    ctx.fillStyle = '#fd79a8'; ctx.beginPath(); ctx.ellipse(0, -10, 2.5, 1.5, 0, 0, Math.PI*2); ctx.fill();
    
    if (skin.effectType === 'SPARKLE' && Math.random() > 0.8) createParticles(0, -40, 1, skin.glowColor, 'SPARKLE');
    ctx.restore();

    // 6. Particles & Items
    state.items.forEach(i => {
        ctx.fillStyle = "#fdcb6e";
        ctx.beginPath(); ctx.arc(i.x+10, i.y+10, 9, 0, Math.PI*2); ctx.fill();
    });

    state.particles.forEach(pt => {
        ctx.globalAlpha = pt.life;
        ctx.fillStyle = pt.color;
        ctx.beginPath(); 
        if (pt.type === 'MAGIC_PUFF') ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI*2);
        else if (pt.type === 'SPARKLE') {
             ctx.moveTo(pt.x, pt.y-pt.size); ctx.lineTo(pt.x+pt.size, pt.y);
             ctx.lineTo(pt.x, pt.y+pt.size); ctx.lineTo(pt.x-pt.size, pt.y); ctx.closePath();
        } else if (pt.type === 'BINARY') {
             ctx.font = `${Math.floor(pt.size + 4)}px monospace`; ctx.fillText(Math.random() > 0.5 ? '0' : '1', pt.x, pt.y);
        } else if (pt.type === 'LEAF' || pt.type === 'PETAL') {
             ctx.ellipse(pt.x, pt.y, pt.size, pt.size/2, Math.PI/4, 0, Math.PI*2);
        } else if (pt.type === 'BUBBLE') {
             ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI*2);
             ctx.stroke();
        } else if (pt.type === 'SAND') {
             // Horizontal streak
             ctx.rect(pt.x, pt.y, pt.size * 4, pt.size);
        } else if (pt.type === 'LUMERION_GLOW') {
             ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI*2);
        } else if (pt.type === 'POLLEN') {
             ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI*2);
        } else if (pt.type === 'HEART') {
             // Draw heart shape
             const topCurveHeight = pt.size * 0.3;
             ctx.moveTo(pt.x, pt.y + topCurveHeight);
             ctx.bezierCurveTo(pt.x, pt.y, pt.x - pt.size / 2, pt.y, pt.x - pt.size / 2, pt.y + topCurveHeight);
             ctx.bezierCurveTo(pt.x - pt.size / 2, pt.y + (pt.size + topCurveHeight) / 2, pt.x, pt.y + (pt.size + topCurveHeight) / 2, pt.x, pt.y + pt.size);
             ctx.bezierCurveTo(pt.x, pt.y + (pt.size + topCurveHeight) / 2, pt.x + pt.size / 2, pt.y + (pt.size + topCurveHeight) / 2, pt.x + pt.size / 2, pt.y + topCurveHeight);
             ctx.bezierCurveTo(pt.x + pt.size / 2, pt.y, pt.x, pt.y, pt.x, pt.y + topCurveHeight);
        } else ctx.rect(pt.x, pt.y, pt.size, pt.size);
        ctx.fill();
    });
    ctx.globalAlpha = 1.0;

    // 7. Foreground Bokeh (Lights)
    state.bgLayers.lights.forEach(l => {
        ctx.globalAlpha = 0.15;
        ctx.fillStyle = l.color;
        ctx.beginPath(); ctx.arc(l.x, l.y, l.size, 0, Math.PI*2); ctx.fill();
    });
    ctx.globalAlpha = 1.0;

    // 8. Vignette & HUD & Fog
    if (season === 'SPRING') {
        const fog = ctx.createLinearGradient(0, height - 200, 0, height);
        fog.addColorStop(0, 'rgba(85, 239, 196, 0.0)');
        fog.addColorStop(1, 'rgba(85, 239, 196, 0.2)');
        ctx.fillStyle = fog;
        ctx.fillRect(0, height - 200, width, 200);
    }

    const gradient = ctx.createRadialGradient(width/2, height/2, height/3, width/2, height/2, height);
    gradient.addColorStop(0, 'rgba(0,0,0,0)');
    gradient.addColorStop(1, 'rgba(0,0,0,0.4)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0,0,width,height);

    ctx.fillStyle = "white";
    ctx.font = "bold 36px 'Fredoka'";
    ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 6; ctx.shadowOffsetX = 2; ctx.shadowOffsetY = 2;
    ctx.fillText(Math.floor(state.score).toString(), 24, 60);
    
    ctx.font = "bold 16px 'Fredoka'";
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.fillText(state.zone.replace('_', ' '), 24, 85);
  };

  return <canvas ref={canvasRef} className="w-full h-full block touch-none" />;
};

export default GameCanvas;
