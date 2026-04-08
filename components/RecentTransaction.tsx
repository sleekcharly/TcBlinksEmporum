import React from 'react';
import Link from 'next/link';
import { ArrowRight, CreditCard } from 'lucide-react';

type Props = {};

const RecentTransaction = (props: Props) => {
  return (
    <div className="flex flex-col space-y-2  bg-gray-200 dark:bg-[#434957] rounded-md p-3 h-[327px] overflow-y-scroll">
      <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-300 dark:border-gray-600">
        <h5>Recent Transactions</h5>
        <Link href="/my-admin/orders" className="flex items-center space-x-2">
          <p>View all</p>
          <ArrowRight size={15} />
        </Link>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex flex-col space-y-1">
          <p>orderId</p>
          <p>email</p>
        </div>
        <div className="flex items-center space-x-2">
          <div>₦amount</div>
          <span className="flex items-center space-x-1">
            <CreditCard size={15} />
            <p>Paid</p>
          </span>
        </div>
      </div>
    </div>
  );
};

export default RecentTransaction;
