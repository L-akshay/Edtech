import CourseDetailPage from "@/components/course/CourseDetailPage";

export const metadata = {
  title: "Quran Memorization (Hifz) - Learn Quran Online",
  description: "Commit the Quran to memory with a proven system of memorization and retention.",
};

export default function QuranMemorizationPage() {
  return <CourseDetailPage courseKey="quranMemorization" imageSrc="/memorization.jpg" />;
}
