import Image from 'next/image';
import React from 'react';

interface CardProps {
  title: string;
  imageSrc: string;
  description: string;
  lessons: number;
  practice: number;
  isActive: boolean;
  stacker?: string;
  onClick: () => void;
  styleClass?: string;
}

const Card = ({
  title,
  imageSrc,
  description,
  lessons,
  practice,
  stacker,
  isActive,
  onClick,
  styleClass = 'w-full md:w-[40%]',
}: CardProps) => {
  return (
    <div
      className={`card mx-5 md:mx-0 p-5 ${styleClass} flex justify-between md:justify-center align-middle flex-row gap-4 bg-[#FFFFFF] rounded-[40px] shadow-md cursor-pointer ${isActive ? 'border border-[#FF7F24]' : ''}`}
      onClick={onClick}
    >
      <div className="content-card flex flex-col justify-center items-start gap-2 w-2/4">
        <span
          className={`stacer ${stacker ? 'bg-[#FF7F24] text-[#ffffff] ' : ''} text-[12px]  px-2 py-1 w-auto rounded`}
        >
          {stacker}
        </span>

        <p className="title-card text-[#0026B2] text-[14px] md:text-[24px] font-bold">{title}</p>
        <p className="description-card text-[#515251] text-[8px] md:text-[15px]">{description}</p>
        <div className="icons-card flex justify-start align-middle gap-3 ">
          <div className="icon-one flex flex-row gap-2">
            <div className="icon w-6 h-6 relative flex justify-center items-center">
              <Image
                alt="icon"
                src="/images/icons-v2/Vector.svg"
                fill
                className=" absolute object-none"
              />
            </div>
            <p> {lessons} Lessons</p>
          </div>
          <div className="icon-two flex flex-row gap-2">
            <div className="icon w-6 h-6 relative flex justify-center items-center">
              <Image
                alt="icon"
                src="/images/icons-v2/Vector1.svg"
                fill
                className=" absolute object-none"
              />
            </div>
            <p> {practice} Practice</p>
          </div>
        </div>
      </div>
      <div className="image-card relative w-[60px] md:w-[125px] h-[60px] md:h-[100]">
        <Image src={imageSrc} alt="icon" className="absolute object-contain" fill />
      </div>
    </div>
  );
};

export default Card;
