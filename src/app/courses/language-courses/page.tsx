import CourseDetailPage from "@/components/course/CourseDetailPage";

export const metadata = {
  title: "Islamic Language Courses - Learn Quran Online",
  description: "Learn Quranic Arabic to understand the meaning behind the recitation.",
};

export default function LanguageCoursesPage() {
  return <CourseDetailPage courseKey="languageCourses" imageSrc="/islamic-studies.jpg" />;
}
