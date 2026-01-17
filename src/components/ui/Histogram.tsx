 const Histogram = ({ 
  data, 
  range, 
  min, 
  max 
}: { 
  data: number[], 
  range: [number, number], 
  min: number, 
  max: number 
}) => {
  return (
    <div className="flex items-end justify-between gap-[2px] h-12 px-1 mb-[-10px]">
      {data.map((height, i) => {
        // Calculate the value this bar represents
        const barValue = min + (i / (data.length - 1)) * (max - min);
        // Check if the bar falls within the selected range
        const isActive = barValue >= range[0] && barValue <= range[1];
        
        return (
          <div
            key={i}
            className={`w-1 rounded-t-sm transition-colors duration-200 ${
              isActive ? "bg-blue-500" : "bg-gray-200"
            }`}
            style={{ height: `${height}%` }}
          />
        );
      })}
    </div>
  );
};
 export default Histogram;