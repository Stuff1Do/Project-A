"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createClient } from "@/lib/supabase/client"

export type StudySession = {
  id: string
  user_id: string
  started_at: string
  duration_minutes: number
}

const KEY = ["study_sessions"]

export function useStudySessions() {
  return useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("study_sessions")
        .select("*")
        .order("started_at", { ascending: false })
      if (error) throw error
      return data as StudySession[]
    },
  })
}

export function useSaveSession() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: { started_at: string; duration_minutes: number }) => {
      const supabase = createClient()
      const { error } = await supabase.from("study_sessions").insert(input)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}