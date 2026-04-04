import React from 'react';
import { Button } from './ui/button';

type Props = {};

const RecentTransaction = (props: Props) => {
  return (
    <div className="flex flex-col space-y-2  bg-gray-200 dark:bg-[#434957] rounded-md p-3 h-[327px] overflow-y-scroll">
      <h5>Recent Transactions</h5>
      <div className="flex items-center justify-between">
        <div className="flex flex-col space-y-1">
          <p>userId</p>
          <p>firstname</p>
        </div>
        <div>date</div>
        <Button>price</Button>
      </div>
    </div>
  );
};

export default RecentTransaction;
