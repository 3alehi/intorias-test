// BookPage.tsx یا page.tsx

import AwardList from "@/components/AwardList";
import Breadcrumb from "@/components/Breadcrumb";
import ButtonSave from "@/components/ButtonSave";
import ColletionBox from "@/components/Collection/ColletionBox";
import TextWithReadMore from "@/components/TextWithReadMore";
import { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

export interface BookItem {
  id: number;
  title: string;
  media_files:[];
  price: number;
  main_price: number;
  price_formatted: string;
  main_price_formatted: string;
}

export interface Creator {
  id: number;
  title: string;
  name?: string;
  birthday?: string;
  nickname?: string;
  description?: string;
  media_files: {
    conversion_links: {
      thumbnail_192_192: string;
    };
  }[];
  awards: {
    id: number;
    title: string;
    link?: string;
    media_files: {
      conversion_links: {
        thumbnail_192_192: string;
      };
    }[];
  }[];
}

export interface CreatorApiResponse {
  data: Creator;
}

export interface BooksApiResponse {
  data: BookItem[];
  meta: {
    current_page: number;
    last_page: number;
    total: number;
  };
}

interface Award {
  id: string;
  title: string;
  link?: string;
  media_files: {
    conversion_links: {
      thumbnail_192_192: string;
    };
  }[];
}

interface AwardsApiResponse {
  data: Award[];
}

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getDataAwards(): Promise<AwardsApiResponse> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const res = await fetch(`${API_URL}/awards?page=1`, {
    next: { revalidate: 21600 },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch awards: ${res.statusText}`);
  }

  return res.json();
}

async function getBooksPublisher(page: number , id:string): Promise<BooksApiResponse> {
  
  const url = new URL(`${process.env.NEXT_PUBLIC_API_URL}/books`);
  url.searchParams.append("page", String(page));
  url.searchParams.append("filter[producer_id]",id);

  const res = await fetch(url.toString(), {
    next: { revalidate: 21600 },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch books: ${res.statusText}`);
  }

  return res.json();
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/producers/${id}`,
    {
      next: { revalidate: 21600 },
    }
  );

  if (!res.ok) {
    return {
      title: "خطا | اینطوریاس",
      description: "خطا در بارگذاری اطلاعات ناشر",
    };
  }

  const { data }: CreatorApiResponse = await res.json();

  return {
    title: data.title ? `${data.title} | اینطوریاس` : "ناشر | اینطوریاس",
    description: data.description || "توضیحات پیش‌فرض",
  };
}

export default async function BookPage({ params }: PageProps) {
  const { id } = await params;

  const [producerRes, awardsPromise, booksPromise] = await Promise.all([
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/producers/${id}`, {
      next: { revalidate: 21600 },
    }),
    getDataAwards(),
    getBooksPublisher(1, id).catch(() => ({ data: [] as BookItem[], meta: { current_page: 1, last_page: 1, total: 0 } })),
  ]);

  if (!producerRes.ok) {
    if (producerRes.status === 404) return notFound();
    throw new Error(`Failed to fetch producer: ${producerRes.statusText}`);
  }

  const { data }: CreatorApiResponse = await producerRes.json();
  const awards = awardsPromise;
  const books: BookItem[] = (booksPromise as BooksApiResponse).data || [];

  return (
    <div className="mb-[150px] max-md:mb-[78px]">
   <div
        className="h-[268px] relative max-md:h-[177px] bg-cover"
        style={{ backgroundImage: "url('/Baner.png')" }}
      >
        <div className="max-md:px-4">
          <Breadcrumb
            showMobile={true}
            items={[
              { label: "ناشران", href: "publishers/list" },
              { label: data.title, href: "" },
            ]}
          />
        </div>

        <div className="absolute -bottom-[90px] max-md:-bottom-[50px] mr-[154px] max-md:mr-0 max-md:justify-center max-md:w-full  max-lg:-bottom-[50px]  max-lg:mr-0 max-lg:justify-center max-lg:w-full w-fit flex flex-col items-center">
          <Image
            className="w-[192px] max-md:w-[122px] max-md:h-[122px] max-lg:w-[122px] max-lg:h-[122px] h-[192px] rounded-full bg-black border-2 border-white "
            width={192}
            height={192}
            src={
              data.media_files[0]?.conversion_links.thumbnail_192_192 ||
              "/placeholder.jpg"
            }
            alt="Creator"
          />
        </div>

        <div className="flex items-center justify-between absolute bottom-5 left-0 right-0 px-4 max-md:hidden max-lg:hidden">
          <p className="text-customGray font-black text-4xl mr-[373px]">
            {data.title}
          </p>
          <ButtonSave  publisher={true} id={id} />
        </div>
      </div>


      <div className="max-md:px-4 max-md:mt-20 max-lg:px-4 max-lg:mt-20">
      <p className="text-customGray font-black text-xl hidden mt-19 mx-auto w-full max-md:flex max-lg:flex justify-center">
        {data.title || "ناشر"}
      </p>
        <div className="max-md:flex max-lg:flex hidden w-full justify-center mt-6">
                <ButtonSave publisher={true} id={id} />
      
              </div>

        <div className="mt-4 grid grid-cols-2 mr-[373px]  max-md:mr-0 max-md:grid-cols-1  max-lg:mr-0 max-lg:grid-cols-1 gap-8">
          <div className="text-customGray text-lg font-extralight max-md:text-sm max-md:font-light">
            <TextWithReadMore
              htmlContent={data.description || "بدون توضیحات"}
            />
          </div>

          {awards.data?.length > 0 && <AwardList awards={awards.data} />}
        </div>

        <div className="mt-19 max-md:mt-12">
          <div className="grid xl:grid-cols-4 max-md:grid-cols-1 lg:grid-cols-4 max-lg:grid-cols-3 max-md:gap-2  max-lg:gap-2">
            {books.map((item: BookItem, index: number) => (
              <ColletionBox
                key={index}
                counter={index}
                id={item.id}
                src={item.media_files}
                title={item.title}
                main_price_formatted={item.main_price_formatted}
                price_formatted={item.price_formatted}
                price={item.price}
                main_price={item.main_price}
                page={1}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
