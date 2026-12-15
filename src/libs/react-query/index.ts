import { QueryClient } from "@tanstack/react-query"

export const queryClient = new QueryClient()

// ISR 요청마다 새 캐시를 써 다른 페이지의 데이터를 직렬화하지 않는다
export const createPageQueryClient = () => new QueryClient()
