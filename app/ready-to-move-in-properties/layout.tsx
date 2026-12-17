import type { Metadata } from "next";

export const metadata: Metadata = {
    title: {
        absolute: "Ready to Move In Properties in Pune | PropertyDrone Realty",
    },
    description:
        "Explore verified Ready to Move In residential flats, apartments, villas, row houses, and commercial offices & shops in Pune. Zero waiting period, immediate possession.",
    keywords: [
        "ready to move in properties Pune",
        "ready possession flats Pune",
        "ready to move commercial office Pune",
        "ready to move 2 BHK Baner",
        "ready to move 3 BHK Wakad",
        "PropertyDrone Realty",
    ],
    alternates: {
        canonical: "https://propertydronerealty.com/ready-to-move-in-properties",
    },
    openGraph: {
        title: "Ready to Move In Properties in Pune | PropertyDrone Realty",
        description:
            "Browse verified Ready to Move In residential and commercial properties in Pune with immediate possession.",
        url: "https://propertydronerealty.com/ready-to-move-in-properties",
        type: "website",
    },
    robots: {
        index: true,
        follow: true,
    },
};

export default function ReadyToMoveInLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return children;
}
