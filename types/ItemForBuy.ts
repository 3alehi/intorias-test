interface ItemForBuy {
  id: number;
  title: string;
  discount:string;
  structure_title: string;
  max_number: number;
  media_files: {
    collection_name?: string;

    main_link: string;
    conversion_links: {
      large_thumbnail_260_260: string;
    };
  }[];
  price: number;
  main_price: number;
  price_formatted: string;
  quantity: number;
  in_stock_count: number;
}
