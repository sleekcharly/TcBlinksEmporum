import StatBox from '@/components/StatBox';
import React from 'react';
import { FaCartArrowDown, FaPeopleCarry } from 'react-icons/fa';
import { TbCurrencyNaira, TbSum } from 'react-icons/tb';
import { FcSalesPerformance } from 'react-icons/fc';
import { RiProductHuntFill, RiUserSmileFill } from 'react-icons/ri';
import RevenueChart from '@/components/RevenueChart';
import RecentTransaction from '@/components/RecentTransaction';
import LowStockAlerts from '@/components/LowStockAlerts';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PlusIcon } from 'lucide-react';

type Props = {};

const page = (props: Props) => {
  return (
    <div className="p-3">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-y-2 mb-7 ">
          <h2 className="text-xl lg:text-2xl font-bold">DASHBOARD</h2>
          <h5 className="text-[#3da58a]">Welcome to your dashboard</h5>
        </div>
        <Link href="/my-admin/new-product">
          <Button className="flex items-center space-x-2">
            <PlusIcon />
            <p>New Product</p>
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 mb-5">
        <StatBox
          title="450,000"
          subtitle="Total Sales"
          increase={14}
          icon1={<FcSalesPerformance className="w-10 h-10" />}
          icon2={<TbCurrencyNaira className="w-10 h-10" />}
        />

        <StatBox
          title="1,200"
          subtitle="Total Orders"
          icon1={<FaCartArrowDown className="w-10 h-10" />}
          icon2={<TbSum className="w-10 h-10" />}
        />

        <StatBox
          title="250"
          subtitle="Total Products"
          icon1={<RiProductHuntFill className="w-10 h-10" />}
          icon2={<TbSum className="w-10 h-10" />}
        />

        <StatBox
          title="150"
          subtitle="Registered Users"
          icon1={<FaPeopleCarry className="w-10 h-10" />}
          icon2={<RiUserSmileFill className="w-10 h-10" />}
        />
      </div>

      {/* charts */}
      <section className="grid grid-cols-1 lg:grid-cols-4 gap-2 mb-5">
        <div className="col-span-4 mb-5">
          <RevenueChart />
        </div>

        <div className="col-span-4 lg:col-span-2">
          <LowStockAlerts />
        </div>

        <div className="col-span-4 lg:col-span-2">
          <RecentTransaction />
        </div>
      </section>
    </div>
  );
};

export default page;
