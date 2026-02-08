import React from 'react';
import { Check, ChevronRight, ChevronLeft } from 'lucide-react';

interface StepWizardProps {
  steps: string[];
  currentStep: number;
  onStepClick: (step: number) => void;
}

export const StepWizard: React.FC<StepWizardProps> = ({ steps, currentStep, onStepClick }) => {
  return (
    <div className="w-full mb-8">
      {/* Desktop Steps */}
      <div className="hidden md:flex justify-between items-center relative">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -z-0 -translate-y-1/2 rounded-full"></div>
        <div 
            className="absolute top-1/2 left-0 h-1 bg-blue-600 -z-0 -translate-y-1/2 rounded-full transition-all duration-300"
            style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
        ></div>
        
        {steps.map((label, index) => {
            const isCompleted = index < currentStep;
            const isCurrent = index === currentStep;

            return (
                <div key={index} className="flex flex-col items-center z-10 cursor-pointer group" onClick={() => index < currentStep && onStepClick(index)}>
                    <div 
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-colors duration-200 
                        ${isCompleted ? 'bg-blue-600 border-blue-600 text-white' : 
                          isCurrent ? 'bg-white border-blue-600 text-blue-600' : 'bg-white border-gray-300 text-gray-400'}`}
                    >
                        {isCompleted ? <Check size={16} /> : index + 1}
                    </div>
                    <span className={`text-xs mt-2 font-medium absolute -bottom-6 w-24 text-center ${isCurrent ? 'text-blue-600' : 'text-gray-400'}`}>
                        {label}
                    </span>
                </div>
            );
        })}
      </div>

      {/* Mobile Steps */}
      <div className="flex md:hidden items-center justify-between bg-white p-4 rounded-lg shadow-sm border border-gray-100">
        <div className="flex flex-col">
            <span className="text-xs text-gray-500 uppercase font-semibold tracking-wider">Step {currentStep + 1} of {steps.length}</span>
            <span className="text-sm font-bold text-gray-900">{steps[currentStep]}</span>
        </div>
        <div className="flex space-x-1">
            {steps.map((_, i) => (
                <div key={i} className={`h-1.5 w-1.5 rounded-full ${i === currentStep ? 'bg-blue-600' : i < currentStep ? 'bg-blue-300' : 'bg-gray-200'}`} />
            ))}
        </div>
      </div>
    </div>
  );
};