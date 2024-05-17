import React from "react";

export type ModalLinksProps = {
    title: string;
    linkArray?: {
        name: string;
        path: string;
        icon?: React.ReactNode;
    }[];
    individualLink?: string;
    individualLinkName?: string;
};

export const ModalLinks: React.FC <ModalLinksProps> = ({title,linkArray,individualLink,individualLinkName}) => (
    <div className="mx-4 my-6 text-xl">
        <h1 className="font-semibold">{title}</h1>
        <div className="h-px hover:underline"/>
        {
            linkArray &&
            linkArray.map((category, index) => (
                <ul key={index} className="text-primaryGreen hover:underline">
                    <li className="my-4 flex gap-2">
                        {category.icon && <span>{category.icon}</span>}
                        <a href={category.path} className="text-lg">{category.name}</a>
                    </li>
                </ul>
            ))
        }
    </div>
);