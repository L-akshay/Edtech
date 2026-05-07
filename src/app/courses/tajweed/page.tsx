import CourseDetailPage from "@/components/course/CourseDetailPage";

export const metadata = {
  title: "Tajweed Course - Learn Quran Online",
  description: "Master the rules of Quranic recitation and exact pronunciation.",
};

export default function TajweedPage() {
  return <CourseDetailPage courseKey="tajweed" imageSrc="/tajweed.jpg" />;
}
