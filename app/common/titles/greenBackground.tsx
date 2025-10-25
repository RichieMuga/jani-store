export type GreenBackgroundTitleProps = {
    title:string;
    link:string;
}

export const GreenBackgroundTitle: React.FC<GreenBackgroundTitleProps> = ({title,link}) => {
    return(
        <div className="flex justify-between my-2 py-2 px-4 text-white bg-primaryGreen">
            <h3 className="font-semibold">{title}</h3>
            <a className="hover:underline" href={link}>See More {">>"}</a>
        </div>
    )
}