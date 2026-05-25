import { FlashList } from "@shopify/flash-list";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function List({ numColumns = 1, URL, renderItem, ListEmptyComponent, dataKey }) {
  const [data, setData] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const PAGE_SIZE = 10;

  async function fetchPage(page: number) {
    const start = page * PAGE_SIZE;
    const response = await fetch(`${URL}?skip=${start}&limit=${PAGE_SIZE}`);

    if (!response.ok) {
      throw new Error("Failed to fetch users");
    }


    const data = await response.json();
    const total = data.total

    return { data: dataKey ? data[dataKey] : data, total };
  }

  const isFetchingRef = useRef(false);

  const loadPage = useCallback(async (pageToLoad: number, mode: "initial" | "refresh" | "more") => {
    if (isFetchingRef.current) {
      return;
    }

    isFetchingRef.current = true;

    if (mode === "initial") {
      setIsInitialLoading(true);
    } else if (mode === "refresh") {
      setIsRefreshing(true);
    } else {
      setIsLoadingMore(true);
    }

    try {
      const { data: nextData, total } = await fetchPage(pageToLoad);
      setError(null);

      setData((current) => {
        const merged = mode === "more" ? [...current, ...nextData] : nextData;
        setHasMore(merged.length < total);
        return merged;
      });

      setPage(pageToLoad + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      isFetchingRef.current = false;
      setIsInitialLoading(false);
      setIsRefreshing(false);
      setIsLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    loadPage(0, "initial");
  }, [loadPage]);

  const handleRefresh = useCallback(() => {
    setHasMore(true);
    loadPage(0, "refresh");
  }, [loadPage]);

  const handleLoadMore = useCallback(() => {
    if (!hasMore || isInitialLoading || isRefreshing || isLoadingMore) {
      return;
    }

    loadPage(page, "more");
  }, [hasMore, isInitialLoading, isLoadingMore, isRefreshing, loadPage, page]);

  if (isInitialLoading && data.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {error ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <FlashList
        numColumns={numColumns}
        data={data}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          !isRefreshing ? <ListEmptyComponent onRetry={handleRefresh} /> : null
        }
        ListFooterComponent={
          isLoadingMore ? (
            <View style={styles.footer}>
              <ActivityIndicator />
            </View>
          ) : null
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={data.length === 0 ? styles.emptyListContent : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 10,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  row: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  name: {
    fontSize: 17,
    fontWeight: "600",
    marginBottom: 4,
  },
  meta: {
    fontSize: 14,
    color: "#555",
    marginTop: 2,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#ddd",
    marginLeft: 16,
  },
  footer: {
    paddingVertical: 20,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 16,
  },
  retryButton: {
    fontSize: 16,
    color: "#007AFF",
    fontWeight: "600",
  },
  errorBanner: {
    backgroundColor: "#fdecea",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  errorText: {
    color: "#b00020",
    fontSize: 14,
  },
});
