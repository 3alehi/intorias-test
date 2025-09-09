"use client";
import React, { useState, useEffect } from "react";
import Close from "../icons/Close";
import DisLike from "../icons/DisLike";
import LikeSuges from "../icons/LikeSuges";
import AddComment from "../icons/AddComment";
import PluseIcon from "../icons/PluseIcon";
import Delete from "../icons/Delete";
import { getRankAttributes } from "@/utils/api/rankService";
import { sendComment } from "@/utils/api/commentService";
import toast, { Toaster } from "react-hot-toast";
import CommentSuccess from "../Comment/CommentSuccess";

interface SendCommentPopUpProps {
  setShow: (show: boolean) => void;
  title: string;
  src: string;
  productId: string;
  refetch: () => void;
}

interface RankAttribute {
  id: number;
  title: string;
}

export const SendCommentPopUp: React.FC<SendCommentPopUpProps> = ({
  setShow,
  title,
  src,
  productId,
  refetch
}) => {
  const [attributes, setAttributes] = useState<RankAttribute[]>([]);
  const [ratings, setRatings] = useState<{ [key: number]: string }>({});
  const [i_suggest, setI_suggest] = useState<string>("");
  const [desc, setDesc] = useState<string>("");
  const [inputValue, setInputValue] = useState<string>("");
  const [comments, setComments] = useState<string[]>([]);
  const [inputValueM, setInputValueM] = useState<string>("");
  const [commentsM, setCommentsM] = useState<string[]>([]);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [inputError, setInputError] = useState(false);
  const [inputMError, setInputMError] = useState(false);
  const [descError, setDescError] = useState(false);

  const ratingOptions = [
    { value: "1", label: "بد" },
    { value: "2", label: "معمولی" },
    { value: "3", label: "خوب" },
    { value: "4", label: "خیلی خوب" },
    { value: "5", label: "فوق‌العاده" },
  ];

  const hasEnglishChars = (text: string) => {
    return /[a-zA-Z]/.test(text);
  };

  useEffect(() => {
    getRankAttributes(Number(productId))
      .then((data) => {
        setAttributes(data);
        const init: { [key: number]: string } = {};
        data.forEach((attr: RankAttribute) => (init[attr.id] = "0"));
        setRatings(init);
      })
      .finally(() => setLoading(false));
  }, [productId]);

  const handleRatingChange = (id: number, value: string) => {
    setRatings((prev) => ({ ...prev, [id]: value }));
  };

  const handleInputValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const hasEnglish = hasEnglishChars(value);
    setInputError(hasEnglish);
    const filtered = value.replace(/[^\u0600-\u06FF\s0-9۰-۹]/g, "");
    setInputValue(filtered);
  };

  const handleInputValueMChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const hasEnglish = hasEnglishChars(value);
    setInputMError(hasEnglish);
    const filtered = value.replace(/[^\u0600-\u06FF\s0-9۰-۹]/g, "");
    setInputValueM(filtered);
  };

  const handleDescChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const hasEnglish = hasEnglishChars(value);
    setDescError(hasEnglish);
    const filtered = value.replace(/[^\u0600-\u06FF\s0-9۰-۹]/g, "");
    setDesc(filtered);
  };

  const handleAddComment = () => {
    if (inputValue.trim() !== "" && !inputError) {
      setComments([...comments, inputValue]);
      setInputValue("");
      setInputError(false);
    }
  };
  const handleDeleteComment = (index: number) => {
    setComments(comments.filter((_, i) => i !== index));
  };
  const handleAddCommentM = () => {
    if (inputValueM.trim() !== "" && !inputMError) {
      setCommentsM([...commentsM, inputValueM]);
      setInputValueM("");
      setInputMError(false);
    }
  };
  const handleDeleteCommentM = (index: number) => {
    setCommentsM(commentsM.filter((_, i) => i !== index));
  };

  const isFormValid = () => {
    if (!i_suggest || !desc.trim()) return false;
    if (inputError || inputMError || descError) return false;
    return Object.values(ratings).every((score) => Number(score) >= 1);
  };

  const handleSubmit = async () => {
    if (!isFormValid()) return;
    setSending(true);
    const payload = {
      i_suggest,
      is_anonymous: isAnonymous ? 1 : 0,
      body: desc,
      features: Object.entries(ratings).map(([id, score]) => ({
        rank_attribute_id: Number(id),
        score: Number(score),
      })),
      advantages: comments.map((title) => ({ title })),
      disadvantages: commentsM.map((title) => ({ title })),
    };
    try {
      await sendComment(Number(productId), payload);
      refetch();
      setShowSuccess(true);
    } catch (err) {
      console.error(err);
      toast.error("خطا در ارسال نظر. لطفاً دوباره تلاش کنید.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />
      {showSuccess ? (
        <CommentSuccess onClose={() => setShow(false)} />
      ) : (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[10000] px-4 md:px-0"
          onClick={() => setShow(false)}
        >
          <div
            className="bg-white text-customGray py-3 px-4 rounded-lg w-[459px] max-h-[80vh] overflow-y-scroll"
            onClick={(e) => e.stopPropagation()}
          >
          {/* هدر */}
          <div className="flex justify-between items-center">
            <div className="flex">
              <img
                src={loading ? "/placeholder.png" : src}
                className="w-8 h-8 object-cover rounded-full"
                alt=""
              />
              <div className="text-customGray mr-2">
                <p className="font-light">
                  {loading ? (
                    <span className="bg-gray-200 h-3 w-20 block rounded animate-pulse"></span>
                  ) : (
                    "ثبت نظر شما"
                  )}
                </p>
                <p className="text-[10px]">
                  {loading ? (
                    <span className="bg-gray-200 h-2 w-16 block rounded animate-pulse"></span>
                  ) : (
                    title
                  )}
                </p>
              </div>
            </div>
            <p
              className="border rounded-2xl py-3 px-3 border-lightGrayBlue w-fit cursor-pointer"
              onClick={() => setShow(false)}
            >
              <Close />
            </p>
          </div>

          {loading ? (
            <div className="mt-4 space-y-4 animate-pulse">
              <div className="flex items-center space-x-4">
                <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-2 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
              <div className="h-12 bg-gray-200 rounded w-full"></div>
              <div className="h-12 bg-gray-200 rounded w-full"></div>
              <div className="h-12 bg-gray-200 rounded w-full"></div>
              <div className="h-10 bg-gray-200 rounded w-full"></div>
              <div className="h-10 bg-gray-200 rounded w-full"></div>
            </div>
          ) : (
            <>
              {/* پیشنهاد */}
              <div className="mt-4 font-light">
                <p>مطالعه این کتاب را به دیگران پیشنهاد می‌دهید؟</p>
                <div className="mt-4 grid px-2 grid-cols-2 border rounded-md py-2">
                  <p
                    className={`cursor-pointer flex justify-center items-center py-2 rounded-xl mx-2 ${
                      i_suggest === "0"
                        ? "bg-red-100 text-customRed border border-red-500"
                        : "bg-white text-customGray"
                    }`}
                    onClick={() => setI_suggest("0")}
                  >
                    <span className="ml-2">
                      <DisLike />
                    </span>
                    پیشنهاد نمی‌کنم
                  </p>
                  <p
                    className={`cursor-pointer flex justify-center items-center py-2 rounded-xl mx-2 ${
                      i_suggest === "1"
                        ? "bg-green-100 text-aquaBlue border border-aquaBlue"
                        : "bg-white text-customGray"
                    }`}
                    onClick={() => setI_suggest("1")}
                  >
                    <span className="ml-2">
                      <LikeSuges />
                    </span>
                    پیشنهاد می‌کنم
                  </p>
                </div>
              </div>

              {/* ویژگی‌ها */}
              {attributes.map((attr) => (
                <div key={attr.id} className="mt-4">
                  <p className="font-medium">{attr.title}</p>
                  <div className="mt-4 grid px-2 grid-cols-5 border rounded-md py-2">
                    {ratingOptions.map(({ value, label }) => (
                      <p
                        key={value}
                        className={`cursor-pointer text-center py-2 rounded-xl transition ${
                          ratings[attr.id] === value
                            ? "bg-red-100 text-customRed border border-red-500"
                            : "bg-white text-customGray"
                        }`}
                        onClick={() => handleRatingChange(attr.id, value)}
                      >
                        {label}
                      </p>
                    ))}
                  </div>
                </div>
              ))}

              {/* نقاط قوت / ضعف */}
              <div className="mt-8 grid grid-cols-2 gap-x-6">
                <div>
                  <p className="font-medium">نقاط قوت</p>
                  <div className={`w-full border px-3 py-3 rounded-lg flex items-center ${inputError ? 'border-red-500' : ''}`}>
                    <input
                      type="text"
                      className="w-[95%] outline-none"
                      value={inputValue}
                      onChange={handleInputValueChange}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.code === "NumpadEnter") {
                          e.preventDefault();
                          handleAddComment();
                        }
                      }}
                    />
                    <span className="cursor-pointer" onClick={handleAddComment}>
                      <AddComment />
                    </span>
                  </div>
                  {inputError && (
                    <p className="text-red-500 text-sm mt-1">فقط حروف فارسی مجاز است</p>
                  )}
                  {comments.map((c, i) => (
                    <p
                      key={i}
                      className="flex items-start mt-2 justify-between"
                      style={{ maxWidth: "100%" }}
                    >
                      <span
                        className="flex items-center overflow-hidden text-ellipsis whitespace-nowrap"
                        title={c}
                      >
                        <span className="ml-1"><PluseIcon /> </span>
                        {c}
                      </span>
                      <span
                        className="cursor-pointer"
                        onClick={() => handleDeleteComment(i)}
                      >
                        <Delete />
                      </span>
                    </p>
                  ))}
                </div>

                <div>
                  <p className="font-medium">نقاط ضعف</p>
                  <div className={`w-full border px-3 py-3 rounded-lg flex items-center ${inputMError ? 'border-red-500' : ''}`}>
                    <input
                      type="text"
                      className="w-[95%] outline-none"
                      value={inputValueM}
                      onChange={handleInputValueMChange}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.code === "NumpadEnter" ) {
                          e.preventDefault();
                          handleAddCommentM();
                        }
                      }}
                    />
                    <span className="cursor-pointer" onClick={handleAddCommentM}>
                      <AddComment />
                    </span>
                  </div>
                  {inputMError && (
                    <p className="text-red-500 text-sm mt-1">فقط حروف فارسی مجاز است</p>
                  )}
                  {commentsM.map((c, i) => (
                    <p
                      key={i}
                      className="flex items-start mt-2 justify-between"
                      style={{ maxWidth: "100%" }}
                    >
                      <span
                        className="flex items-center overflow-hidden text-ellipsis whitespace-nowrap"
                        title={c}
                      >
                        <span className="text-customRed ml-1"> -</span> {c}
                      </span>
                      <span
                        className="cursor-pointer"
                        onClick={() => handleDeleteCommentM(i)}
                      >
                        <Delete />
                      </span>
                    </p>
                  ))}
                </div>
              </div>

              {/* توضیحات */}
              <p className="font-medium mt-4">توضیحات</p>
              <textarea
                value={desc}
                onChange={handleDescChange}
                className={`w-full border outline-none resize-none rounded-md p-4 mt-2 ${descError ? 'border-red-500' : ''}`}
                rows={3}
              ></textarea>
              {descError && (
                <p className="text-red-500 text-sm mt-1">فقط حروف فارسی مجاز است</p>
              )}

              {/* ناشناس */}
              <div className="flex items-center mt-2">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={() => setIsAnonymous(!isAnonymous)}
                />
                <p className="mr-3">انتشار نظر به صورت ناشناس</p>
              </div>

              {/* دکمه ثبت */}
              <button
                onClick={handleSubmit}
                disabled={sending || !isFormValid()}
                className={`w-full rounded-lg py-3 mt-5 text-white ${
                  sending || !isFormValid()
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-aquaBlue"
                }`}
              >
                {sending ? "در حال ارسال..." : "ثبت نظر"}
              </button>
            </>
          )}
          </div>
        </div>
      )}
    </>
  );
};
