import CourseDetailPage from "@/components/course/CourseDetailPage";

export const metadata = {
  title: "Learn Quran Reading - Learn Quran Online",
  description: "A structured journey to reading the Quran with proper pronunciation and fluency.",
};

export default function QuranReadingPage() {
  return <CourseDetailPage courseKey="quranReading" imageSrc="/quran-reading.jpg" />;
}
