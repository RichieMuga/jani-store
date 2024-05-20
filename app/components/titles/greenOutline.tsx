import { GreenBackgroundTitleProps } from "./greenBackground";

export const GreenOutlineTitle: React.FC<GreenBackgroundTitleProps> = ({title, link}) => {
    return(
        <div className="bg-white border border-primary">
            <h3 className="text-primaryGreen font-semibold">{title}</h3>
            <a className="hover:underline" href={link}>See More {">>"}</a>
        </div>
    )
};