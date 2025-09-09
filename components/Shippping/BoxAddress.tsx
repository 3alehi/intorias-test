import { formatPhoneNumber } from '@/utils/helper/FormatPhone';
import React from 'react';
interface BoxAddressProps{
    data:AddressData;
    isLoading?: boolean;
}
const BoxAddress: React.FC <BoxAddressProps> = ({data, isLoading = false}) => {
    
    if (isLoading) {
        return (
            <div className='bg-lightBlueGray rounded-lg py-3 px-5 text-charcoal border border-lightGrayBlue mt-3 animate-pulse'>
                <div className='h-5 bg-gray-300 rounded w-3/4 mb-4'></div>
                <div className='space-y-2'>
                    <div className='h-3 bg-gray-300 rounded w-1/2'></div>
                    <div className='h-3 bg-gray-300 rounded w-2/3'></div>
                    <div className='h-3 bg-gray-300 rounded w-1/2'></div>
                    <div className='h-3 bg-gray-300 rounded w-3/5'></div>
                </div>
            </div>
        );
    }
    
    return (
        <div id='box-address' className='bg-lightBlueGray rounded-lg py-3  px-5 text-charcoal border border-lightGrayBlue mt-3'>
            <p className='text-lg font-light max-md:text-sm line-clamp-1'>{data.full_address}</p>
   <div className='text-sm font-extralight mt-4'>
   <p>آدرس - آدرس</p>
            <p>کد پسیتی : {data.postal_code}</p>
            <p>تلفن : {formatPhoneNumber(data.mobile)}</p>
            <p>تحویل گیرنده :{data.first_name} {data.last_name}</p>
   </div>
        </div>
    );
};

export default BoxAddress;