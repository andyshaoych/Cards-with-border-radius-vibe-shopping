import React, { useRef, useEffect, useState } from 'react';
import './Overlay.css';

// ------------------------------------------------------------------
// SUB-COMPONENT: Product Card
// ------------------------------------------------------------------

function ProductCard({ product, cardRefs, side, isPortrait }) {
  const isLeft = side === 'left';

  // Determine indicator class based on orientation/side
  let indicatorClass = '';
  if (isPortrait) {
    indicatorClass = isLeft ? 'indicator-portrait-left' : 'indicator-portrait-right';
  } else {
    indicatorClass = isLeft ? 'indicator-landscape-left' : 'indicator-landscape-right';
  }

  return (
    <div
      ref={(el) => { cardRefs.current[product.id] = el; }}
      className={`product-card ${isLeft ? 'left' : 'right'}`}
    >
      {/* Hover Indicator */}
      <div className={`hover-indicator ${indicatorClass}`} />

      <div className={`card-inner ${isLeft ? '' : 'reverse'}`}>
        {/* Image / Icon */}
        <div className="card-image">
          {product.image}
        </div>

        {/* Text Content */}
        <div className="card-text">
          <h3 className="card-title">{product.name}</h3>
          <p className="card-desc">{product.description}</p>

          <div className={`card-action-row ${isLeft ? 'left' : 'right'}`}>
            <span className="card-price">{product.price}</span>
            <button
              className="card-buy-btn"
              onClick={() => window.open(`https://www.amazon.com.au/s?k=${product.name}`, '_blank')}
            >
              BUY
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------
// MAIN COMPONENT
// ------------------------------------------------------------------

export function Overlay({ products, trackedPositions }) {
  const cardRefs = useRef({});
  const svgRef = useRef(null);
  const [lines, setLines] = useState([]);

  // Layout State
  const [isPortrait, setIsPortrait] = useState(false);
  const isPortraitRef = useRef(false);

  // Visibility State
  const [leftVisible, setLeftVisible] = useState(false); // Default hidden to trigger anim
  const [rightVisible, setRightVisible] = useState(false);

  // Refs for logic access inside Event Listeners / Animation Loops
  const leftVisibleRef = useRef(leftVisible);
  const rightVisibleRef = useRef(rightVisible);
  const leftTimerRef = useRef(null);
  const rightTimerRef = useRef(null);

  // Sync state to refs
  useEffect(() => { leftVisibleRef.current = leftVisible; }, [leftVisible]);
  useEffect(() => { rightVisibleRef.current = rightVisible; }, [rightVisible]);

  // Handle Resize & Orientation
  useEffect(() => {
    const handleResize = () => {
      const portrait = window.innerHeight > window.innerWidth;
      setIsPortrait(portrait);
      isPortraitRef.current = portrait;
    };
    handleResize(); // Init
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Split products
  const splitIndex = Math.ceil(products.length / 2);
  const leftProducts = products.slice(0, splitIndex);
  const rightProducts = products.slice(splitIndex);

  // ----------------------------------------------------------------
  // MOUSE / TOUCH INTERACTION LOGIC (Auto-Hide/Show)
  // ----------------------------------------------------------------
  useEffect(() => {
    // Detection Parameters
    const EDGE_THRESHOLD = 50;

    const handleMove = (e) => {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;

      const w = window.innerWidth;
      const h = window.innerHeight;

      // Responsive settings
      const isMobile = w < 768;
      const HIDE_DELAY = isMobile ? 500 : 3000; // 0.5s for mobile, 3s for desktop

      const portrait = isPortraitRef.current;

      // Determine zone size based on orientation
      const SIDEBAR_SIZE = portrait ? h * 0.45 : (isMobile ? 240 : 300);

      // --- LEFT (or TOP) SIDEBAR LOGIC ---
      let inLeftZone = false;
      if (portrait) {
        // Top Zone
        inLeftZone = clientY < (leftVisibleRef.current ? SIDEBAR_SIZE : EDGE_THRESHOLD);
      } else {
        // Left Zone
        inLeftZone = clientX < (leftVisibleRef.current ? SIDEBAR_SIZE : EDGE_THRESHOLD);
      }

      if (inLeftZone) {
        if (!leftVisibleRef.current) setLeftVisible(true);
        if (leftTimerRef.current) {
          clearTimeout(leftTimerRef.current);
          leftTimerRef.current = null;
        }
      } else {
        if (leftVisibleRef.current && !leftTimerRef.current) {
          leftTimerRef.current = window.setTimeout(() => {
            setLeftVisible(false);
            leftTimerRef.current = null;
          }, HIDE_DELAY);
        }
      }

      // --- RIGHT (or BOTTOM) SIDEBAR LOGIC ---
      let inRightZone = false;
      if (portrait) {
        // Bottom Zone
        inRightZone = clientY > h - (rightVisibleRef.current ? SIDEBAR_SIZE : EDGE_THRESHOLD);
      } else {
        // Right Zone
        inRightZone = clientX > w - (rightVisibleRef.current ? SIDEBAR_SIZE : EDGE_THRESHOLD);
      }

      if (inRightZone) {
        if (!rightVisibleRef.current) setRightVisible(true);
        if (rightTimerRef.current) {
          clearTimeout(rightTimerRef.current);
          rightTimerRef.current = null;
        }
      } else {
        if (rightVisibleRef.current && !rightTimerRef.current) {
          rightTimerRef.current = window.setTimeout(() => {
            setRightVisible(false);
            rightTimerRef.current = null;
          }, HIDE_DELAY);
        }
      }
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('touchmove', handleMove);

    // Initial Timer to ensure they hide if mouse isn't moving
    leftTimerRef.current = window.setTimeout(() => setLeftVisible(false), 2000);
    rightTimerRef.current = window.setTimeout(() => setRightVisible(false), 2000);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchmove', handleMove);
      if (leftTimerRef.current) clearTimeout(leftTimerRef.current);
      if (rightTimerRef.current) clearTimeout(rightTimerRef.current);
    };
  }, []);

  // ----------------------------------------------------------------
  // ANIMATION LOOP
  // ----------------------------------------------------------------
  useEffect(() => {
    let animationFrameId;

    const tick = () => {
      const newLines = [];
      const portrait = isPortraitRef.current;

      products.forEach((product) => {
        const tracker = trackedPositions.current[product.id];
        const card = cardRefs.current[product.id];

        const isLeftProduct = leftProducts.some(p => p.id === product.id);
        const isVisibleSide = isLeftProduct ? leftVisibleRef.current : rightVisibleRef.current;

        if (tracker && card && tracker.visible && isVisibleSide) {
          const rect = card.getBoundingClientRect();

          let startX, startY;

          if (portrait) {
            // Portrait Mode: Connect to Top/Bottom edges
            if (isLeftProduct) {
              // Top Menu: Connect from Bottom Edge
              startX = rect.left + rect.width / 2;
              startY = rect.bottom;
            } else {
              // Bottom Menu: Connect from Top Edge
              startX = rect.left + rect.width / 2;
              startY = rect.top;
            }
          } else {
            // Landscape Mode: Connect to Side edges
            startX = isLeftProduct ? rect.right : rect.left;
            startY = rect.top + rect.height / 2;
          }

          const endX = tracker.x;
          const endY = tracker.y;

          // Control Point logic
          let midX, midY;
          if (portrait) {
            midX = startX;
            midY = (startY + endY) / 2;
          } else {
            midX = (startX + endX) / 2;
            midY = startY;
          }

          const pathD = `M ${startX} ${startY} C ${midX} ${midY}, ${portrait ? endX : midX} ${portrait ? midY : endY}, ${endX} ${endY}`;
          const key = `line-${product.id}`;

          newLines.push(
            <g key={key}>
              <path
                d={pathD}
                fill="none"
                stroke="white"
                strokeWidth="1.5"
                strokeOpacity="0.3"
                strokeDasharray="4 4"
              />
              <circle cx={endX} cy={endY} r="4" fill="#06b6d4" stroke="white" strokeWidth="2">
                <animate attributeName="r" values="4;6;4" dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="1;0.5;1" dur="2s" repeatCount="indefinite" />
              </circle>
              <circle cx={startX} cy={startY} r="3" fill="#06b6d4" />
            </g>
          );
        }
      });

      setLines(newLines);
      animationFrameId = requestAnimationFrame(tick);
    };

    tick();
    return () => cancelAnimationFrame(animationFrameId);
  }, [products, trackedPositions, leftProducts]);

  // ----------------------------------------------------------------
  // DYNAMIC CLASSES (replaced with BEM Logic)
  // ----------------------------------------------------------------

  // Logic to determine classes:
  // Base: 'sidebar'
  // Variant: 'landscape-left' / 'portrait-top' etc.
  // Visibility: 'hidden-translate...' / 'visible-translate'

  let leftSidebarClass = 'sidebar';
  if (isPortrait) {
    leftSidebarClass += ' portrait-top';
    leftSidebarClass += leftVisible ? ' visible-translate' : ' hidden-translate-y-neg';
  } else {
    leftSidebarClass += ' landscape-left';
    leftSidebarClass += leftVisible ? ' visible-translate' : ' hidden-translate-x-neg';
  }

  let rightSidebarClass = 'sidebar';
  if (isPortrait) {
    rightSidebarClass += ' portrait-bottom';
    rightSidebarClass += rightVisible ? ' visible-translate' : ' hidden-translate-y-pos';
  } else {
    rightSidebarClass += ' landscape-right';
    rightSidebarClass += rightVisible ? ' visible-translate' : ' hidden-translate-x-pos';
  }

  return (
    <>
      <svg
        ref={svgRef}
        className="overlay-svg"
      >
        {lines}
      </svg>

      {/* LEFT / TOP PANEL */}
      <div className={leftSidebarClass}>
        <div className={`product-list`}>
          {leftProducts.map((product) => (
            <div key={product.id} className="product-wrapper">
              <ProductCard
                product={product}
                cardRefs={cardRefs}
                side="left"
                isPortrait={isPortrait}
              />
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT / BOTTOM PANEL */}
      <div className={rightSidebarClass}>
        <div className={`product-list ${isPortrait ? '' : 'mt-16'}`}>
          {rightProducts.map((product) => (
            <div key={product.id} className="product-wrapper">
              <ProductCard
                product={product}
                cardRefs={cardRefs}
                side="right"
                isPortrait={isPortrait}
              />
            </div>
          ))}
        </div>

        {!isPortrait && (
          <div className="footer-info">
            <p className="footer-text-1">SYS.VER.2.0.4</p>
            <p className="footer-text-2">AUGMENTED_LAYER_ACTIVE</p>
          </div>
        )}
      </div>
    </>
  );
}
