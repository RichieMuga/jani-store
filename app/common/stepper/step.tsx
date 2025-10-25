interface StepProps {
  number: number;
  title: string;
  description: string;
  isActive: boolean;
  isCompleted: boolean;
  isLast: boolean;
  style?: React.CSSProperties;
}

export default function Step({ number, title, description, isActive, isCompleted, isLast, style }: StepProps) {
  const activeClass = isActive ? 'bg-primaryGreen text-white' : 'bg-gray text-darkGray';
  const completedClass = isCompleted ? 'bg-secondaryBlue text-white' : activeClass;
  const textClass = isActive ? 'text-primaryGreen' : 'text-darkGray';
  const paragraphClass = isActive ? 'text-black' : 'text-darkGray'

  return (
    <li className="relative animate-fadeIn" style={style}>
      <div className="flex items-start">
        <div className="flex items-center h-10 w-10">
          <div className={`relative z-10 w-8 h-8 flex items-center justify-center ${completedClass} rounded-full ${isCompleted || isActive ? 'ring-2 ring-white' : 'ring-1 ring-gray'} transition-all duration-500 animate-scaleIn`}>
            {isCompleted ? (
              <svg className="w-5 h-5 text-white animate-checkmark" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            ) : (
              <span className="text-sm">{number}</span>
            )}
          </div>
        </div>
        <div className="ml-4 mt-1">
          <h4 className={`text-lg font-medium ${textClass} transition-colors duration-300`}>
            {title}
          </h4>
          <p className={`text-xs ${paragraphClass}`}>{description}</p>
        </div>
      </div>
      {!isLast && (
        <div 
          className={`absolute top-10 left-4 -ml-px mt-0.5 w-0.5 animate-expandVertical`} 
          style={{
            height: '100%',
            backgroundColor: isCompleted ? '#4F46E5' : '#E5E7EB',
            transition: 'background-color 0.5s ease'
          }}
          aria-hidden="true"
        ></div>
      )}
    </li>
  );
}
