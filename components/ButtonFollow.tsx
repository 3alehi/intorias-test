import React from "react";
import Folowing from "./icons/Folowing";

export default function ButtonFollow() {
  return (
    <button className="  text-sm font-medium border border-lightGrayBlue text-aquaBlue rounded-lg py-3 max-md:py-1 max-md:px-6 px-9 flex items-center justify-center">
      <span className="ml-2">
        <Folowing />
      </span>
      دنبال کردن
    </button>
  );
}
