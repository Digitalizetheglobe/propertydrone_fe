import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReadyToMoveDetail, { ReadyToMovePropertyData } from "@/app/components/ReadyToMoveDetail";

const API_BASE = "https://api.propertydronerealty.com";

async function getProperty(slug: string): Promise<ReadyToMovePropertyData | null> {
    const isNumeric = /^\d+$/.test(slug);

    if (isNumeric) {
        try {
            const res = await fetch(`${API_BASE}/api/ready-to-move-in/${slug}`, { cache: "no-store" });
            if (res.ok) return res.json();
        } catch {
            // fallback to slug
        }
    }

    try {
        const res = await fetch(`${API_BASE}/api/ready-to-move-in/slug/${slug}`, { cache: "no-store" });
        if (res.ok) return res.json();
    } catch {
        // ignore
    }

    return null;
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const property = await getProperty(slug);

    if (!property) {
        return {
            title: "Property Not Found | PropertyDrone Realty",
        };
    }

    const locationText = `${property.location || "Pune"}${property.city ? `, ${property.city}` : ""}`;
    const title = `${property.title} | Ready to Move In in ${locationText}`;
    const description =
        property.description?.slice(0, 155) ||
        `${property.title} (${property.propertyType}) in ${locationText}. Ready to Move In property with immediate possession.`;

    return {
        title: { absolute: title },
        description,
        alternates: {
            canonical: `https://propertydronerealty.com/ready-to-move-in-properties/${property.slug || property.id}`,
        },
        openGraph: {
            title,
            description,
            url: `https://propertydronerealty.com/ready-to-move-in-properties/${property.slug || property.id}`,
            type: "website",
        },
    };
}

export default async function ReadyToMovePropertyPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const property = await getProperty(slug);

    if (!property) {
        notFound();
    }

    return <ReadyToMoveDetail property={property} />;
}
