export default function ComicDots({ className = '', size = 'md', opacity = 'default' }) {
  const sizeClass = size === 'sm' ? 'bg-comic-dots-sm' : size === 'lg' ? 'bg-comic-dots-lg' : 'bg-comic-dots';
  return (
    <div className={`absolute inset-0 pointer-events-none ${sizeClass} ${className}`} />
  );
}
