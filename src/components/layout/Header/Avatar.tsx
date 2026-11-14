import React from 'react';

interface AvatarProps {
  isCondensed: boolean;
  src?: string;
  alt?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  isCondensed,
  src = "/assets/drea.jpg",
  alt = "دکتر احسان عابدینی"
}) => {
  return (
    <div className={`relative transition-all duration-300 ease-in-out ${
      isCondensed ? 'w-[38px] h-[38px]' : 'w-[80px] h-[80px]'
    }`}>
      <img
        src={src}
        alt={alt}
        className="w-full h-full rounded-full object-cover border-2 border-slate-700/50 shadow-md hover:scale-105 transition-transform duration-200"
      />
    </div>
  );
};
