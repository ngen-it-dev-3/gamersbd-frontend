import React from "react";
import { notFound } from "next/navigation";
import { getGameBySlug } from "@/data/freeGamesData";
import FreeGameDetailsClient from "@/components/freeGames/FreeGameDetailsClient";

interface PageProps {
    params: Promise<{ slug: string }>;
}

const FreeGameDetailsPage = async ({ params }: PageProps) => {
    const { slug } = await params;
    const game = getGameBySlug(slug);

    if (!game) {
        notFound();
    }

    return <FreeGameDetailsClient game={game} />;
};

export default FreeGameDetailsPage;
