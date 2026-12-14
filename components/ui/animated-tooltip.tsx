"use client";
import Image from "next/image";
import React, { Dispatch, MouseEvent, SetStateAction, useState } from "react";
import {
  motion,
  useTransform,
  AnimatePresence,
  useMotionValue,
  useSpring,
} from "framer-motion";

const RANK_WHEEL_GRADIENTS: Record<number, string> = {
  1: "conic-gradient(from 0deg, #3cfb5a, #ffffff, #16a34a, #ffffff, #3cfb5a)",
  2: "conic-gradient(from 0deg, #3b82f6, #ffffff, #60a5fa, #ffffff, #3b82f6)",
  3: "conic-gradient(from 0deg, #eab308, #ffffff, #facc15, #ffffff, #eab308)",
};

export const AnimatedTooltip = ({
  items,
  setIsUserActionVisible,
}: {
  items: {
    id: number;
    name: string;
    designation: string;
    image: string;
    rank?: number | null;
  }[];
  setIsUserActionVisible: Dispatch<SetStateAction<boolean>>;
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const springConfig = { stiffness: 100, damping: 5 };
  const x = useMotionValue(0); // going to set this value on mouse move
  // rotate the tooltip
  const rotate = useSpring(
    useTransform(x, [-100, 100], [-45, 45]),
    springConfig,
  );
  // translate the tooltip
  const translateX = useSpring(
    useTransform(x, [-100, 100], [-50, 50]),
    springConfig,
  );
  const handleMouseMove = (event: MouseEvent<HTMLImageElement>) => {
    const halfWidth = event.currentTarget.offsetWidth / 2;
    x.set(event.nativeEvent.offsetX - halfWidth); // set the x value, which is then used in transform and rotate
  };

  return (
    <>
      {items.map((item) => (
        <div
          className="relative group"
          key={item.name}
          onMouseEnter={() => setHoveredIndex(item.id)}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <AnimatePresence mode="popLayout">
            {hoveredIndex === item.id && (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.6 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: {
                    type: "spring",
                    stiffness: 260,
                    damping: 10,
                  },
                }}
                exit={{ opacity: 0, y: 20, scale: 0.6 }}
                style={{
                  translateX: translateX,
                  rotate: rotate,
                  whiteSpace: "nowrap",
                }}
                className="absolute -top-11 -left-1/2 translate-x-1/2 flex text-xs  flex-col items-center justify-center rounded-md bg-black z-50 shadow-xl px-4 py-2"
              >
                <div className="absolute inset-x-10 z-30 w-[20%] -bottom-px bg-gradient-to-r from-transparent via-emerald-500 to-transparent h-px " />
                <div className="absolute left-10 w-[40%] z-30 -bottom-px bg-gradient-to-r from-transparent via-sky-500 to-transparent h-px " />
                <div className="font-bold text-white relative z-30 text-xs">
                  {item.name}
                </div>
                <div className="text-white text-xs">{item.designation}</div>
              </motion.div>
            )}
          </AnimatePresence>
          {item.rank && RANK_WHEEL_GRADIENTS[item.rank] ? (
            <div
              onClick={() => setIsUserActionVisible(true)}
              className="relative rounded-full p-[2.5px] overflow-hidden size-10 cursor-pointer group-hover:scale-105 group-hover:z-30 transition duration-500"
            >
              <div
                aria-hidden="true"
                style={{ background: RANK_WHEEL_GRADIENTS[item.rank] }}
                className="pointer-events-none absolute left-1/2 top-1/2 w-[200%] aspect-square animate-rank-wheel"
              />
              <Image
                onMouseMove={handleMouseMove}
                height={100}
                width={100}
                src={item.image}
                alt={item.name}
                referrerPolicy="no-referrer"
                className="relative object-cover !m-0 !p-0 object-top rounded-full w-full h-full bg-muted"
              />
            </div>
          ) : (
            <Image
              onMouseMove={handleMouseMove}
              height={100}
              width={100}
              src={item.image}
              alt={item.name}
              referrerPolicy="no-referrer"
              onClick={() => setIsUserActionVisible(true)}
              className="object-cover !m-0 !p-0 object-top rounded-full size-9 border-2 group-hover:scale-105 group-hover:z-30 border-white relative transition duration-500 cursor-pointer"
            />
          )}
        </div>
      ))}
    </>
  );
};
