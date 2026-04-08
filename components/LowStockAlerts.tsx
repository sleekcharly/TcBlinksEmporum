import React from 'react';
import { AlertTriangle } from 'lucide-react';

type Props = {};

const LowStockAlerts = (props: Props) => {
  return (
    <div className="flex flex-col space-y-2  bg-gray-200 dark:bg-[#434957] rounded-md p-3 h-[327px] overflow-y-scroll">
      <div className="flex items-center space-x-2 mb-3 pb-3 border-b border-gray-300 dark:border-gray-600">
        <AlertTriangle size={15} />
        <h5>Low Stock Alerts</h5>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <p>Product name</p>
        </div>

        <p>3 left</p>
      </div>
    </div>
  );
};

export default LowStockAlerts;
