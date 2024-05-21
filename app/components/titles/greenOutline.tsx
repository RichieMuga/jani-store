import { GreenBackgroundTitleProps } from "./greenBackground";

export const GreenOutlineTitle: React.FC<GreenBackgroundTitleProps> = ({title, link}) => {
    return(
        <div className="flex justify-between my-2 py-2 px-4 bg-white border border-primaryGreen">
            <h3 className="text-primaryGreen font-semibold">{title}</h3>
            <a className="hover:underlin text-primaryGreen" href={link}>See More {">>"}</a>
        </div>
    )
};