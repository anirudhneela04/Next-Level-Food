import Link from "next/link";

export default function NotFound() {
    return <main className="not-found">
        <h1>Meal not Found</h1>
        <p>Unfortunately, we could not find the requested page or meal data.</p>
        <Link href='/'>Home Page</Link>
    </main>
}