import CourseDetailPage from "@/components/course/CourseDetailPage";

export const metadata = {
  title: "Learn Qaida Online - Learn Quran Online",
  description: "Master the Noorani Qaida, the fundamental building block for Quranic literacy.",
};

export default function QaidaPage() {
  // Using an existing image as fallback
  return <CourseDetailPage courseKey="qaida" imageSrc="/bismillah-bg.png" />;
}
