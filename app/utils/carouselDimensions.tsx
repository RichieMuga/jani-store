import { AiFillStar } from "react-icons/ai";

export const responsive = {
  superLargeDesktop: {
    // the naming can be any, depends on you.
    breakpoint: { max: 4000, min: 3000 },
    items: 8,
  },
  desktop4: {
    breakpoint: { max: 3000, min: 1250 },
    items: 6,
  },
  desktop3: {
    breakpoint: { max: 1250, min: 1024 },
    items: 5,
  },
  desktop2: {
    breakpoint: { max: 1024, min: 870 },
    items: 4,
  },
  tablet: {
    breakpoint: { max: 870, min: 620 },
    items: 3,
  },
  tablet2: {
    breakpoint: { max: 620, min: 380 },
    items: 2,
  },
  mobile: {
    breakpoint: { max: 380, min: 0 },
    items: 2,
  },
};

export const responsiveImages = {
  desktop: {
    breakpoint: {
      max: 3000,
      min: 1024,
    },
    items: 1,
  },
  mobile: {
    breakpoint: {
      max: 464,
      min: 0,
    },
    items: 1,
  },
  tablet: {
    breakpoint: {
      max: 1024,
      min: 464,
    },
    items: 1,
  },
};

export function loopReviews(reviewNum: number) {
  for (let i = 0; i <= reviewNum; i++) {
    if (reviewNum === 0) {
      return <span></span>;
    }
    if (reviewNum === 1) {
      return (
        <span className="yellow_review">
          <AiFillStar />
        </span>
      );
    }
    if (reviewNum === 2) {
      return (
        <span className="yellow_review flex">
          <AiFillStar />
          <AiFillStar />
        </span>
      );
    }
    if (reviewNum === 3) {
      return (
        <span className="yellow_review flex">
          <AiFillStar />
          <AiFillStar />
          <AiFillStar />
        </span>
      );
    }
    if (reviewNum === 4) {
      return (
        <span className="yellow_review flex">
          <AiFillStar />
          <AiFillStar />
          <AiFillStar />
          <AiFillStar />
        </span>
      );
    }
    if (reviewNum === 5) {
      return (
        <span className="yellow_review flex">
          <AiFillStar />
          <AiFillStar />
          <AiFillStar />
          <AiFillStar />
          <AiFillStar />
        </span>
      );
    }
    return <span></span>;
  }
}
