"use client";

import { useEffect, useState } from "react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/lib/axios-client";
import { ResumeType } from "@/types";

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

export function ResumeTable() {
  const [isLoading, setIsLoading] = useState(true);
  const [resumes, setResumes] = useState<ResumeType[] | null>([]);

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
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Profession</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell>
                  <Skeleton className="h-4 w-[200px]" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-[150px]" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-[100px]" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>Author</TableHead>
            <TableHead>Profession</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {resumes ? (
            resumes.length > 0 ? (
              resumes.map((resume) => (
                <TableRow key={resume._id}>
                  <TableCell className="font-medium">{resume.title}</TableCell>
                  <TableCell>{resume.personal_info.full_name}</TableCell>
                  <TableCell>{resume.personal_info.profession}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell className="font-medium" colSpan={3}>
                  No resumes created
                </TableCell>
              </TableRow>
            )
          ) : (
            <TableRow>
              <TableCell className="font-medium" colSpan={3}>
                Load Resumes Error
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
