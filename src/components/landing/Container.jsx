export default function Container({ children, narrow = false, className = '' }) {
  return (
    <div
      className={`mx-auto w-full px-5 md:px-8 ${
        narrow ? 'max-w-[720px]' : 'max-w-[1160px]'
      } ${className}`}
    >
      {children}
    </div>
  );
}
