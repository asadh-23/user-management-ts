
type PageLoaderProps = {
  text?: string;
};

const PageLoader = ({ text = "Setting things up" }: PageLoaderProps) => {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white">

      {/* Spinner */}
      <div className="relative flex items-center justify-center">
        <div className="h-20 w-20 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600"></div>

        <div className="absolute flex items-center justify-center">
          <div className="h-10 w-10 animate-pulse rounded-full bg-blue-100 flex items-center justify-center">
            <span className="text-blue-600 font-bold text-xs">HOKZ</span>
          </div>
        </div>
      </div>

      {/* Text Section */}
      <div className="mt-4 flex flex-col items-center">
        <h2 className="text-lg font-semibold text-gray-700 tracking-wide">
          {text}
        </h2>
        <p className="text-sm text-gray-400 animate-pulse">
          Please wait a moment...
        </p>
      </div>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 h-1 w-full overflow-hidden bg-gray-100">
        <div className="h-full w-1/3 animate-progress bg-blue-600"></div>
      </div>
    </div>
  );
};

export default PageLoader;
