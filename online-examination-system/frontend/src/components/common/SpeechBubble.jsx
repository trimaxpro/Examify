export default function SpeechBubble({
  children,
  direction = 'left',
  className = '',
  size = 'md',
  borderWidth = 'border-2',
}) {
  const tailPosition = {
    left: 'right-full top-1/2 -translate-y-1/2 border-r-0',
    right: 'left-full top-1/2 -translate-y-1/2 border-l-0',
    top: 'bottom-full left-1/2 -translate-x-1/2 border-b-0',
    bottom: 'top-full left-1/2 -translate-x-1/2 border-t-0',
  };

  const tailShape = {
    left: 'w-4 h-4',
    right: 'w-4 h-4',
    top: 'w-4 h-4',
    bottom: 'w-4 h-4',
  };

  const isHorizontal = direction === 'left' || direction === 'right';

  return (
    <div className={`relative inline-block ${className}`}>
      <div
        className={`
          relative bg-card border-border ${borderWidth} rounded-2xl px-5 py-3
          shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]
          font-medium text-sm text-foreground leading-relaxed
        `}
      >
        {children}
      </div>
      <div
        className={`
          absolute ${tailPosition[direction]} ${tailShape[direction]}
          bg-card border-border ${borderWidth}
          ${isHorizontal ? 'border-t-transparent border-b-transparent' : 'border-l-transparent border-r-transparent'}
          rotate-45
        `}
      />
    </div>
  );
}
