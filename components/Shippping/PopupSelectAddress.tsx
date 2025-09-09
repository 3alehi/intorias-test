"use client";
import React, { useRef, useCallback, useState } from "react";
import Close from "../icons/Close";
import NewAddress from "../icons/NewAddress";
import ArrowLeft from "../icons/ArrowLeft";
import { getAddress } from "@/utils/api/getAddress";
import { useInfiniteQuery } from "@tanstack/react-query";
import SelectedAddress from "./SelectedAddress";
import { Address } from "@/types/Address";

interface PopupSelectAddressProps {
  address_id: number;
  shippingId: number;
  refectShipping: () => void;
  refetch: () => void;
  showEditpopup: boolean;
  setshowEdit: (showEditpopup: boolean) => void;
  setShowPopup: (show: boolean) => void;
  setAddressId: (AddressId: string) => void; 
  setShowCreateAddress:(show : boolean) => void;
  onAddressSelectionStart?: () => void;
  onAddressSelectionEnd?: () => void;
}

const PopupSelectAddress: React.FC<PopupSelectAddressProps> = ({
  address_id,
  shippingId,
  refetch,
  refectShipping,
  setShowPopup,
  showEditpopup,
  setshowEdit,
  setAddressId,
  setShowCreateAddress,
  onAddressSelectionStart,
  onAddressSelectionEnd
}) => {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const [isAnyAddressSelecting, setIsAnyAddressSelecting] = useState(false);

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage
  } = useInfiniteQuery({
    queryKey: ["getAddress"],
    queryFn: ({ pageParam = 1 }) => getAddress(pageParam),
    getNextPageParam: (lastPage, allPages) => {
      // Check if there are more pages based on the meta information
      if (lastPage.meta && lastPage.meta.current_page < lastPage.meta.last_page) {
        return lastPage.meta.current_page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,

    refetchOnWindowFocus: false,
  });

  const lastAddressRef = useCallback((node: HTMLDivElement) => {
    if (observerRef.current) observerRef.current.disconnect();
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    });
    if (node) observerRef.current.observe(node);
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Flatten all addresses from all pages
  const allAddresses = data?.pages.flatMap(page => page.data) || [];

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 max-md:px-4">
        <div className="bg-white p-7 shadow-lg w-[468px] max-h-[80vh] overflow-y-auto rounded-lg">
          <div className="flex justify-center items-center h-64">
            <div className="text-center">
              <div className="animate-spin border-t-2 border-b-2 border-aquaBlue w-8 h-8 rounded-full mx-auto mb-4"></div>
              <p className="text-customGray text-sm">در حال بارگذاری آدرس‌ها...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 max-md:px-4">
      <div className="bg-white p-7 shadow-lg w-[468px] max-h-[80vh] overflow-y-auto rounded-lg">
        <div className="flex justify-between items-center">
          <p className="text-xl font-light text-customGray">انتخاب آدرس</p>
          <p
            className="cursor-pointer border py-3 px-3 rounded-2xl border-lightGrayBlue"
            onClick={() => {
              setShowPopup(false);
            }}
          >
            <Close />
          </p>
        </div>
        <div className="bg-lightBlueGray py-3 px-5 mt-8 rounded-xl flex justify-between cursor-pointer" onClick={()=>{
          setShowCreateAddress(true)
          setShowPopup(false)
        }}>
          <p className="flex">
            <NewAddress />
            <span className="mr-4 text-sm font-medium text-customGray">
              ثبت آدرس
            </span>
          </p>
          <ArrowLeft />
        </div>
        <div className="mt-6 flex flex-col gap-2">
          {allAddresses.map((item: Address, index: number) => (
            <div
              key={item.id}
              ref={index === allAddresses.length - 1 ? lastAddressRef : undefined}
            >
              <SelectedAddress
                refetch={refetch}
                refectShipping={refectShipping}
                address={item}
                address_id={address_id}
                shippingId={shippingId}
                setShowPopup={setShowPopup}
                setshowEdit={setshowEdit}
                showEditpopup={showEditpopup}
                setAddressId={setAddressId}
                onSelectionStart={() => {
                  setIsAnyAddressSelecting(true);
                  onAddressSelectionStart?.();
                }}
                onSelectionEnd={() => {
                  setIsAnyAddressSelecting(false);
                  onAddressSelectionEnd?.();
                }}
              />
            </div>
          ))}
          {isFetchingNextPage && (
            <div className="text-center py-4 text-gray-500">
              در حال بارگذاری آدرس‌های بیشتر...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PopupSelectAddress;
