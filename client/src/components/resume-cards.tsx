"use client";

import { useEffect, useState } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ResumeType } from "@/types";
import api from "@/lib/axios-client";

const MOCK_RESUMES = [
  {
    id: "1",
    title: "Senior Frontend Developer",
    author: "Sarah Johnson",
    profession: "Software Engineer",
  },
  {
    id: "2",
    title: "UX Designer Portfolio",
    author: "Michael Chen",
    profession: "Product Designer",
  },
  {
    id: "3",
    title: "Full Stack Engineer",
    author: "Emily Davis",
    profession: "Web Developer",
  },
  {
    id: "4",
    title: "Marketing Manager",
    author: "David Wilson",
    profession: "Marketing Specialist",
  },
  {
    id: "5",
    title: "Data Scientist Resume",
    author: "Jessica Taylor",
    profession: "Data Scientist",
  },
];

export function ResumeCards() {
  const [isLoading, setIsLoading] = useState(true);
  const [resumes, setResumes] = useState<ResumeType[] | null>(null);

  const loadResumes = async (): Promise<ResumeType[] | null> => {
    try {
      const response = await api.get(`/resume/all`);

      if (response.status !== 200) {
        return null;
      }

      return response.data.resumes;
    } catch (error) {
      return null;
    }
  };

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        setIsLoading(true);
        setResumes(await loadResumes());
      } catch (error) {
        setResumes(null);
      } finally {
        setIsLoading(false);
      }
    };
    fetchResumes();
  }, []);

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="overflow-hidden">
            <CardHeader className="space-y-2">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-4 w-4/5" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4 w-1/3" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {resumes ? (
        resumes.length > 0 ? (
          resumes.map((resume) => (
            <Card
              key={resume._id}
              className="hover:shadow-md transition-shadow"
            >
              <CardHeader>
                <CardTitle>{resume.title}</CardTitle>
                <CardDescription>
                  By {resume.personal_info.full_name}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {resume.personal_info.profession}
                </p>
              </CardContent>
            </Card>
          ))
        ) : (
          <p>No resumes created</p>
        )
      ) : (
        <p>Load Resumes Error</p>
      )}
    </div>
  );
}
