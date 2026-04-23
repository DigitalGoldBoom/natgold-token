import { useEffect, useRef } from 'react';

interface Props {
  /**
   * TradingView symbol identifier.
   * For COMEX gold futures: "COMEX:GC1!"
   * For spot gold: "OANDA:XAUUSD" or "FX:XAUUSD"
   */
  symbol: string;
  width?: number | string;
  height?: number;
}

/**
 * Embeds a TradingView "Single Quote" widget — compact price tile showing
 * the latest quote for a symbol. Matches the visual footprint of the NatGold
 * BIV and AISC widgets (~110px tall).
 *
 * The widget loads TradingView's embed script dynamically, which appends
 * an iframe inside the container ref. Unmount cleanup clears the DOM so
 * the widget doesn't duplicate on remounts or tab switches.
 */
export function TradingViewSingleQuote({ symbol, width = '100%', height = 110 }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Clear any previous widget instance
    container.innerHTML = '';

    // TradingView expects this specific DOM structure
    const widgetDiv = document.createElement('div');
    widgetDiv.className = 'tradingview-widget-container__widget';
    container.appendChild(widgetDiv);

    const script = document.createElement('script');
    script.src =
      'https://s3.tradingview.com/external-embedding/embed-widget-single-quote.js';
    script.async = true;
    script.type = 'text/javascript';
    script.innerHTML = JSON.stringify({
      symbol,
      colorTheme: 'light',
      isTransparent: false,
      locale: 'en',
      width,
    });
    container.appendChild(script);

    return () => {
      if (container) container.innerHTML = '';
    };
  }, [symbol, width]);

  return (
    <div
      className="tradingview-widget-container"
      ref={containerRef}
      style={{
        width: '100%',
        minHeight: height,
      }}
    />
  );
}
