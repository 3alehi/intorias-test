import ProductSkeleton from '@/components/Skeleton/ProductSkeleton';

export default function Loading() {
  return (
    <div className='max-lg:px-6 lg:px-6 xl:px-0 max-md:px-0'>
      <ProductSkeleton />
    </div>
  );
}
