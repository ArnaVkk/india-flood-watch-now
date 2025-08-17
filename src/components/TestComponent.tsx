import React from 'react';

const TestComponent: React.FC = () => {
  return (
    <div className="p-8 bg-blue-100 min-h-screen">
      <h1 className="text-4xl font-bold text-blue-800 mb-4">FloodWatch India - Test Page</h1>
      <p className="text-lg text-gray-700 mb-4">
        If you can see this message, the React application is working correctly!
      </p>
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold mb-2">System Status:</h2>
        <ul className="list-disc list-inside space-y-1">
          <li>✅ React App Running</li>
          <li>✅ Tailwind CSS Working</li>
          <li>✅ TypeScript Compiled</li>
          <li>✅ Vite Dev Server Active</li>
        </ul>
      </div>
    </div>
  );
};

export default TestComponent;
