import React, { useEffect, useRef, useState } from 'react';
import * as PIXI from 'pixi.js';

const PROXIMITY_RADIUS = 180; // Slightly larger for better UX

const PixiCosmos = ({ users, currentPlayerId, onPlayerMove, onProximityChange }) => {
  const containerRef = useRef(null);
  const appRef = useRef(null);
  const avatarsRef = useRef({});
  const [isReady, setIsReady] = useState(false);

  // Stable reportProximity logic to prevent loops
  const reportProximity = useRef(onProximityChange);
  useEffect(() => { reportProximity.current = onProximityChange; }, [onProximityChange]);

  useEffect(() => {
    let app = null;
    let destroyed = false;

    const startCosmos = async () => {
      console.log('🌌 Starting High-Res Cosmos Rendering...');
      app = new PIXI.Application();
      await app.init({
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: 0x050508,
        antialias: true,
        resolution: window.devicePixelRatio || 1,
        autoDensity: true,
      });

      if (destroyed) {
        app.destroy(true);
        return;
      }

      if (containerRef.current) {
        containerRef.current.appendChild(app.canvas);
      }

      // Layer 1: Background Starfield & Grid
      const worldContainer = new PIXI.Container();
      app.stage.addChild(worldContainer);

      const grid = new PIXI.Graphics();
      const gridSize = 100;
      for (let i = 0; i < app.screen.width * 2; i += gridSize) {
        grid.moveTo(i, 0).lineTo(i, app.screen.height * 2).stroke({ width: 0.5, color: 0x7c4dff, alpha: 0.05 });
      }
      for (let j = 0; j < app.screen.height * 2; j += gridSize) {
        grid.moveTo(0, j).lineTo(app.screen.width * 2, j).stroke({ width: 0.5, color: 0x7c4dff, alpha: 0.05 });
      }
      worldContainer.addChild(grid);

      // Manual Resize Handler
      const onResize = () => {
        if (app && app.renderer) {
          app.renderer.resize(window.innerWidth, window.innerHeight);
        }
      };
      window.addEventListener('resize', onResize);
      app._onResizeManual = onResize;

      appRef.current = app;
      setIsReady(true);
    };

    startCosmos();

    return () => {
      destroyed = true;
      if (app) {
        if (app._onResizeManual) window.removeEventListener('resize', app._onResizeManual);
        try {
          app.destroy({ children: true, texture: true });
        } catch (e) {
          console.warn('Silent destroy check:', e.message);
        }
        appRef.current = null;
      }
    };
  }, []);

  // Sync Logic
  useEffect(() => {
    const app = appRef.current;
    if (!app || !isReady) return;

    const currentIds = new Set(users.map(u => u.id));
    Object.keys(avatarsRef.current).forEach(id => {
      if (!currentIds.has(id)) {
        app.stage.removeChild(avatarsRef.current[id].view);
        delete avatarsRef.current[id];
      }
    });

    const nearbyList = [];
    const me = users.find(u => u.id === currentPlayerId);

    users.forEach(user => {
      let avatar = avatarsRef.current[user.id];

      if (!avatar) {
        const container = new PIXI.Container();
        const color = user.color ? parseInt(user.color.replace('#', '0x')) : 0x7c4dff;
        
        // Shadow
        const shadow = new PIXI.Graphics().circle(0, 0, 22).fill({ color: 0x000000, alpha: 0.4 });
        shadow.y = 10;
        shadow.scale.y = 0.5;

        // Proximity Aura (pulsing logic could be added)
        if (user.id === currentPlayerId) {
          const aura = new PIXI.Graphics().circle(0, 0, PROXIMITY_RADIUS).stroke({ width: 1.5, color, alpha: 0.08 });
          container.addChild(aura);
        }

        // Body
        const body = new PIXI.Graphics();
        body.circle(0, -10, 24).fill(color);
        body.circle(0, -35, 14).fill(0xffffff); // Head area
        
        // Label using v8 signature
        const nameText = new PIXI.Text({
          text: user.userId || 'Citizen',
          style: {
            fill: '#ffffff',
            fontSize: 12,
            fontWeight: '900',
            letterSpacing: 1,
            dropShadow: {
               alpha: 0.5,
               blur: 4,
               color: '#000000',
               distance: 2,
            }
          }
        });
        nameText.anchor.set(0.5);
        nameText.y = 35;

        container.addChild(shadow);
        container.addChild(body);
        container.addChild(nameText);
        app.stage.addChild(container);

        avatar = { view: container };
        avatarsRef.current[user.id] = avatar;
      }

      avatar.view.x = user.x;
      avatar.view.y = user.y;

      if (me && user.id !== currentPlayerId) {
        const dx = me.x - user.x;
        const dy = me.y - user.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < PROXIMITY_RADIUS) nearbyList.push(user);
      }
    });

    // Handle reporting back
    reportProximity.current(nearbyList);

  }, [users, currentPlayerId, isReady]);

  // Movement
  useEffect(() => {
    const onKey = (e) => {
      if (!isReady || !currentPlayerId) return;
      const step = 25;
      const me = users.find(u => u.id === currentPlayerId);
      if (!me) return;

      let { x, y } = me;
      const key = e.key.toLowerCase();
      if (['arrowup', 'w'].includes(key)) y -= step;
      if (['arrowdown', 's'].includes(key)) y += step;
      if (['arrowleft', 'a'].includes(key)) x -= step;
      if (['arrowright', 'd'].includes(key)) x += step;
      
      onPlayerMove({ x, y });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [users, currentPlayerId, isReady, onPlayerMove]);

  return <div ref={containerRef} className="w-full h-full cursor-none overflow-hidden" />;
};

export default PixiCosmos;
