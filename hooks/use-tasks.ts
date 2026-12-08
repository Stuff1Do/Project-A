"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createClient } from "@/lib/supabase/client"

export type Task = {
  id: string
  user_id: string
  title: string
  is_done: boolean
  due_date: string | null
  do_date: string | null  
  completed_at: string | null
  label_id: string | null 
  created_at: string
}
const KEY = ["tasks"]

export function useTasks() {
  return useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .order("created_at", { ascending: false })
      if (error) throw error
      return data as Task[]
    },
  })
}

export function useAddTask() {
  const queryClient = useQueryClient()
  return useMutation({
   mutationFn: async (input: { title: string; due_date: string | null; do_date?: string | null; label_id?: string | null }) => {
      const supabase = createClient()
      const { error } = await supabase.from("tasks").insert(input)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}

export function useToggleTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, is_done }: { id: string; is_done: boolean }) => {
      const supabase = createClient()
      const { error } = await supabase.from("tasks").update({ is_done }).eq("id", id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}

export function useDeleteTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const supabase = createClient()
      const { error } = await supabase.from("tasks").delete().eq("id", id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}

