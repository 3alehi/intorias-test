import { Suspense } from "react";
import Breadcrumb from "@/components/Breadcrumb";
import ColletionBox from "@/components/Collection/ColletionBox";
import TextWithReadMore from "@/components/TextWithReadMore";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ButtonSave from "@/components/ButtonSave";
import { notFound } from "next/navigation";

interface BookItem {
  id: number;
  title: string;
  media_files: {
    main_link: string;
    conversion_links?: {
      thumbnail_192_192: string;
    };
  }[];
  price: number;
  main_price: number;
  price_formatted: string;
  main_price_formatted: string;
}

interface Creator {
  name: string;
  birthday?: string;
  nickname?: string;
  description?: string;
  media_files: {
    conversion_links: {
      thumbnail_192_192: string;
    };
  }[];
  awards: {
    title: string;
    link?: string;
    id: string;
    media_files: {
      conversion_links: {
        thumbnail_192_192: string;
      };
    }[];
  }[];
}

interface CreatorApiResponse {
  data: Creator;
}

interface BooksApiResponse {
  data: BookItem[];
}

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

function LoadingSkeleton() {
  return (
    <div className="animate-pulse mb-[150px] max-md:mb-[78px] max-lg:mb-[100px]">
      <div className="h-[268px] relative max-md:h-[177px] max-lg:h-[177px] bg-gray-200"></div>
      <div className="absolute left-0 right-0 -mt-[90px] max-md:-mt-[50px] max-lg:-mt-[50px] mr-[154px] max-md:mr-0 max-lg:mr-0 flex justify-center max-md:w-full max-lg:w-full">
        <div className="w-[192px] h-[192px] max-md:w-[122px] max-md:h-[122px] max-lg:w-[122px] max-lg:h-[122px] rounded-full bg-gray-200 border-2 border-white"></div>
      </div>
      <div className="relative">
        <div className="items-center justify-between absolute -mt-[52px] left-0 right-0 px-4 max-md:hidden max-lg:hidden flex">
          <div className="h-8 bg-gray-200 rounded w-64 mr-[373px]"></div>
          <div className="h-10 bg-gray-200 rounded w-28"></div>
        </div>
      </div>
      <div className="max-md:px-4 max-lg:px-4 mt-20">
        <div className="h-6 bg-gray-200 rounded w-1/2 mx-auto mb-4 max-md:flex max-lg:flex hidden"></div>
        <div className="max-md:flex max-lg:flex hidden w-full justify-center mt-4">
          <div className="h-10 bg-gray-200 rounded w-28"></div>
        </div>
        <div className="mt-4 grid grid-cols-2 mr-[373px] max-md:mr-0 max-lg:mr-0 max-md:grid-cols-1 max-lg:grid-cols-1 gap-8">
          <div>
            <div className="h-4 bg-gray-200 rounded w-2/3 mb-3"></div>
            <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-11/12 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-10/12 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-9/12"></div>
          </div>
          <div className="bg-gray-100 py-12 pr-10 max-md:py-4 max-md:pr-5 max-lg:py-4 max-lg:pr-5 rounded-md h-fit">
            <div className="h-6 bg-gray-200 rounded w-40 mb-4"></div>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center mt-3">
                <div className="w-7 h-7 rounded-full bg-gray-200"></div>
                <div className="h-4 bg-gray-200 rounded w-40 mr-2"></div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-12 grid xl:grid-cols-4 max-md:grid-cols-1 lg:grid-cols-4 max-lg:grid-cols-3 max-md:gap-2 max-lg:gap-2 gap-4">
          {Array.from({ length: 12 }).map((_, index) => (
            <div key={index} className="h-64 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    </div>
  );
}

async function getCreatorsBook(id: string, page: number): Promise<BookItem[]> {
  const url = new URL(`${process.env.NEXT_PUBLIC_API_URL}/books`);
  url.searchParams.append("page", String(page));
  url.searchParams.append("filter[creators.id]", id);

  const res = await fetch(url.toString(), {
    next: { revalidate: 21600 },
  });

  if (!res.ok) {
    // Return empty list on 404 to avoid crashing the page when there are no books
    if (res.status === 404) return [];
    throw new Error(`Fetch error: ${res.statusText}`);
  }

  const { data }: BooksApiResponse = await res.json();
  return data;
}

async function getCreator(id: string): Promise<Creator | null> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/creators/${id}`, {
    next: { revalidate: 21600 },
  });
  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error(`Fetch error: ${res.statusText}`);
  }
  const { data }: CreatorApiResponse = await res.json();
  return data;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const creator = await getCreator(id);
    if (!creator) {
      return {
        title: "خالق پیدا نشد | اینطوریاس",
        description: "موردی برای خالق انتخاب‌شده یافت نشد",
      };
    }
    return {
      title: `${creator.name} | اینطوریاس`,
      description: creator.description || "توضیحات پیش‌فرض",
    };
  } catch {
    return {
      title: "خالق | اینطوریاس",
      description: "توضیحات پیش‌فرض",
    };
  }
}

export default async function BookPage({ params }: PageProps) {
  const { id } = await params;

  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <CreatorContent id={id} />
    </Suspense>
  );
}

async function CreatorContent({ id }: { id: string }) {
  const [creator, books] = await Promise.all([
    getCreator(id),
    getCreatorsBook(id, 1),
  ]);

  if (!creator) {
    return notFound();
  }

  return (
    <div className="mb-[150px] max-md:mb-[78px] max-lg:mb-[100px]">
      <div
        className="h-[268px] relative max-md:h-[177px] max-lg:h-[177px] bg-cover"
        style={{ backgroundImage: "url('/Baner.png')" }}
      >
        <div className="max-md:px-4 max-lg:px-4">
          <Breadcrumb
            showMobile={true}
            items={[
              { label: "نویسندگان", href: "authors/list" },
              { label: creator.name, href: "" },
            ]}
          />
        </div>

        <div className="absolute -bottom-[90px] max-md:-bottom-[50px] max-lg:-bottom-[50px] mr-[154px] max-md:mr-0 max-lg:mr-0 max-md:justify-center max-lg:justify-center max-md:w-full max-lg:w-full w-fit flex flex-col items-center">
          <Image
            className="w-[192px] h-[192px] max-md:w-[122px] max-md:h-[122px] max-lg:w-[122px] max-lg:h-[122px] rounded-full bg-black border-2 border-white"
            width={192}
            height={192}
            src={
              creator.media_files[0]?.conversion_links.thumbnail_192_192 ||
              "/placeholder.jpg"
            }
            alt="Creator"
          />
        </div>

        <div className="flex items-center justify-between absolute bottom-5 left-0 right-0 px-4 max-md:hidden max-lg:hidden">
          <p className="text-customGray font-black text-4xl mr-[373px]">
            {creator.name}
          </p>
          <ButtonSave creator={true} id={id} />
        </div>
      </div>

      <div className="max-md:px-4 max-md:mt-20 max-lg:px-4 max-lg:mt-20">
        <p className="text-customGray font-black text-xl hidden mt-19 mx-auto w-full max-md:flex max-lg:flex justify-center">
          {creator.name}
        </p>
        <div className="max-md:flex max-lg:flex hidden w-full justify-center mt-6">
          <ButtonSave creator={true} id={id} />
        </div>

        <div className="mt-4 grid grid-cols-2 mr-[373px] max-md:mr-0 max-lg:mr-0 max-md:grid-cols-1 max-lg:grid-cols-1 gap-8">
          <div className="text-customGray text-lg font-extralight max-md:text-sm max-md:font-light max-lg:text-sm max-lg:font-light">
            <p>
              متولد: {creator.birthday} تخلص {" "}
              <span>{creator.nickname || "ندارد"}</span>
            </p>
            <TextWithReadMore htmlContent={creator.description || ""} />
          </div>

          {creator.awards?.length > 0 && (
            <div className="bg-light-gray py-12 pr-10 max-md:py-4 max-md:pr-5 max-lg:py-4 max-lg:pr-5 rounded-md leading-9 h-fit">
              <p className="text-lg text-customGray font-medium">
                افتخارات و جوایز
              </p>
              {creator.awards.map((award, index) => (
                <Link
                  key={index}
                  className="flex items-center text-customGray font-extralight text-lg max-md:text-sm max-lg:text-sm mt-3"
                  href={`/award/${award.id}` || "/award"}
                >
                  <Image
                    className="rounded-full"
                    alt=""
                    width={28}
                    height={28}
                    src={
                      award.media_files[0]?.conversion_links.thumbnail_192_192
                    }
                  />
                  <p className="mr-2">{award.title}</p>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="mt-19 max-md:mt-12 max-lg:mt-12">
          <div className="grid xl:grid-cols-4 max-md:grid-cols-1 lg:grid-cols-4 max-lg:grid-cols-3 max-md:gap-2  max-lg:gap-2">
            {books.map((item, index) => (
              <ColletionBox
                counter={index}
                key={index}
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