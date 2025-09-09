'use client';

import { useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import {  Navigation } from 'swiper/modules';
import { Swiper as SwiperType } from 'swiper/types';

import 'swiper/css';
import 'swiper/css/free-mode';
import 'swiper/css/navigation';

import LastMag from './LastMag';
import ArrowLeftt from '../icons/ArrowLeftt';
import ArrowRight from '../icons/ArrowRight';

interface Post {
  id: number;
  title: string;
  excerpt: string;
  thumbnail: string | null;
  categoryName: string | null;
  categoryId?: number | null;
  date: string;
}

interface Props {
  posts: Post[];
  homePage?: boolean;
}

export default function RelatedPostsSlider({ posts, homePage = false }: Props) {
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);

  if (!posts?.length) return null;

  return (
    <div className="relative max-md:px-4">
      {/* دکمه‌های ناوبری فقط در دسکتاپ */}
    <div className='flex justify-between items-center xl:mt-28 max-lg:mt-10 lg:mt-10'>
      <p className='text-2xl text-customGray font-bold'>مطالب مرتبط</p>
        <div className="hidden md:flex justify-end gap-2 mb-4">
       <button
            ref={prevRef}
            disabled={isBeginning}
            className={`border py-1 px-4 rounded-2xl transition ${
              isBeginning
                ? "opacity-40 cursor-not-allowed"
                : "hover:bg-gray-100"
            }`}
          >
            <ArrowRight />
          </button>
          <button
            ref={nextRef}
            disabled={isEnd}
            className={`border py-1 px-4 rounded-2xl transition ${
              isEnd ? "opacity-40 cursor-not-allowed" : "hover:bg-gray-100"
            }`}
          >
            <ArrowLeftt />
          </button>
      </div>
    </div>

      <div className="max-md:-mx-4">
        <Swiper
          modules={[Navigation]}
          spaceBetween={16}
          slidesPerView={1}
          navigation={{
            prevEl: prevRef.current,
            nextEl: nextRef.current,
          }}
          onBeforeInit={(swiper: SwiperType) => {
            if (
              typeof swiper.params.navigation === 'object' &&
              swiper.params.navigation !== null
            ) {
              swiper.params.navigation.prevEl = prevRef.current;
              swiper.params.navigation.nextEl = nextRef.current;
            }
          }}
          onSlideChange={(swiper) => {
            setIsBeginning(swiper.isBeginning);
            setIsEnd(swiper.isEnd);
          }}
          onAfterInit={(swiper) => {
            setIsBeginning(swiper.isBeginning);
            setIsEnd(swiper.isEnd);
          }}
          breakpoints={{
                320: { slidesPerView: 1.3 },
                  640: { slidesPerView: 1.5 },
                  1024: { slidesPerView: 3 },
                  1280: { slidesPerView: 3 },
          }}
        >
          {(homePage ? posts.slice(0, 3) : posts).map((post) => (
            <SwiperSlide key={post.id} className="pb-[60px]">
              <LastMag post={post} />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
}
