"use client"

import Link from "next/link"
import { useState, useCallback, useEffect } from "react"
import { useRouter, useSearchParams, usePathname } from "next/navigation"
import { useSession, signOut } from "next-auth/react"
import { Search, Plus, User, Heart, MessageSquare } from "lucide-react"
import CampusSelector from "./CampusSelector"
import { useCampus } from "./CampusProvider"

export default function Navbar() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { selectedCampus, setSelectedCampus } = useCampus()
  const [searchQuery, setSearchQuery] = useState("")

  const campusFromUrl = searchParams.get("campus") || "all"

  useEffect(() => {
    setSelectedCampus(campusFromUrl)
  }, [campusFromUrl, setSelectedCampus])

  const handleCampusChange = useCallback((campusId: string) => {
    setSelectedCampus(campusId)

    const params = new URLSearchParams(searchParams.toString())
    if (campusId === "all") {
      params.delete("campus")
    } else {
      params.set("campus", campusId)
    }

    const queryString = params.toString()
    const newPath = queryString ? `${pathname}?${queryString}` : pathname
    router.replace(newPath)
  }, [searchParams, pathname, router, setSelectedCampus])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      const params = new URLSearchParams()
      params.set("search", searchQuery.trim())
      if (selectedCampus !== "all") {
        params.set("campus", selectedCampus)
      }
      router.push(`/items?${params.toString()}`)
    }
  }

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-200" role="navigation" aria-label="主导航">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <Link href="/" className="flex items-center space-x-2">
              <span className="text-2xl font-bold text-orange-500">校园闲市</span>
            </Link>
            <CampusSelector 
              selectedCampus={selectedCampus}
              onCampusChange={handleCampusChange}
            />
          </div>

          <div className="hidden md:flex flex-1 max-w-lg mx-8">
            <form onSubmit={handleSearch} className="relative w-full" role="search">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索商品…"
                className="w-full pl-10 pr-4 py-2 rounded-full bg-gray-100 border-none focus:ring-2 focus:ring-orange-500 focus:outline-none"
                aria-label="搜索商品"
                autoComplete="off"
              />
            </form>
          </div>

          <div className="flex items-center space-x-4">
            <Link
              href="/items/new"
              className="hidden sm:flex items-center space-x-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium min-h-[44px]"
              aria-label="发布闲置商品"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>发布闲置</span>
            </Link>

            {status === "loading" ? (
              <div className="w-8 h-8 rounded-full bg-gray-100 animate-pulse" aria-hidden="true" />
            ) : session ? (
              <>
                <Link
                  href="/favorites"
                  className="p-2 text-gray-600 hover:text-orange-500 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                  aria-label="我的收藏"
                >
                  <Heart className="w-6 h-6" />
                </Link>
                <Link
                  href="/messages"
                  className="p-2 text-gray-600 hover:text-orange-500 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                  aria-label="我的消息"
                >
                  <MessageSquare className="w-6 h-6" />
                </Link>
                <div className="relative group">
                  <button 
                    className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 transition-colors min-w-[44px] min-h-[44px]"
                    aria-label="用户菜单"
                    aria-haspopup="true"
                  >
                    <div className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center">
                      {session.user.name?.[0] || <User className="w-4 h-4" />}
                    </div>
                  </button>
                  
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all" role="menu">
                    <Link
                      href="/profile"
                      className="block px-4 py-2 text-sm text-gray-900 hover:bg-gray-100 first:rounded-t-lg"
                      role="menuitem"
                    >
                      个人中心
                    </Link>
                    <Link
                      href="/my-items"
                      className="block px-4 py-2 text-sm text-gray-900 hover:bg-gray-100"
                      role="menuitem"
                    >
                      我的发布
                    </Link>
                    <button
                      onClick={() => signOut()}
                      className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 last:rounded-b-lg"
                      role="menuitem"
                    >
                      退出登录
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  href="/login"
                  className="px-4 py-2 text-gray-900 hover:text-orange-500 transition-colors min-h-[44px] flex items-center"
                >
                  登录
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium min-h-[44px] flex items-center"
                >
                  注册
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
