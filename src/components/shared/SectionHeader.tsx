import Image from 'next/image';
import React from 'react';

interface Props {
  image: string;
  word1: string;
  word2: string;
  classStyle?: string;
  autoSize?: boolean;
}

const SectionHeader = ({
  image,
  word1,
  word2,
  classStyle = 'flex row',
  autoSize = false,
}: Props) => {
  return (
    <div
      className={`section-header  ${autoSize ? 'w-auto' : 'w-67.5'} flex flex-col gap-1 items-center justify-center`}
    >
      {image && (
        <Image
          src={`${image}`}
          alt={`${word1}-${word2}`}
          width={38}
          height={38}
          className="me-auto"
        />
      )}
      <div
        className={`flex gap-1 md:gap-2 items-center text-[32px] md:text-6xl leading-7.5 md:leading-14.75 font-sans ${classStyle}`}
      >
        <p className="text-secondary">{word1?.toLocaleUpperCase()}</p>
        <p className="text-primary">{word2?.toLocaleUpperCase()}</p>
      </div>
    </div>
  );
};

export default SectionHeader;
