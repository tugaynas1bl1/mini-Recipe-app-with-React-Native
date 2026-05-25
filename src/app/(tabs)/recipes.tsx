import { Button, StyleSheet, Text, View } from 'react-native'
import List from '@/components/List'
import { useCallback } from 'react'
import { Link, router, useNavigation } from 'expo-router'
import { Image } from 'expo-image'

const Recipes = () => {


    function EmptyCard({ onRetry }: { onRetry: () => void }) {
        return (
            <View >
                <Text >No recipe found</Text>
                <Text>Pull down to refresh or tap retry.</Text>
                <Text onPress={onRetry}>
                    Retry
                </Text>
            </View>
        );
    }

    function RecipeRow({ recipe }: { recipe: any }) {
            return (
              <View style={styles.recipeCont}>
                <Image style={styles.image} source={{uri: recipe.image}}/>
                <Text style={styles.name}>{recipe.name}</Text>
                <Link style={styles.btn}
                href={{
                  pathname: "/recipeDetails/[id]",
                  params: { id: recipe.id},
                }}
              >
  See full recipe</Link>
             
                
              </View>
              
            );
    }

     const renderItem = useCallback(({ item }: { item: any }) => {
        return <RecipeRow recipe={item} />;
      }, []);

    return (
        <View style={styles.container}>
            <List URL={'https://dummyjson.com/recipes'} renderItem={renderItem} ListEmptyComponent={EmptyCard} dataKey={'recipes'}/>
        </View>
    )
}

export default Recipes

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
    },
    name: {
      textAlign: 'center',
      fontWeight: 'bold',
      fontSize: 25
    },
    recipeCont: {
      flex: 1,
      marginBottom: 100,
      justifyContent: 'center',
      alignItems: 'center',
      gap: 20
    },
    header: {
      textAlign: 'center',
      fontWeight: 'bold',
      fontSize: 16,
      marginTop: 15,
      marginBottom: 3
    },
    btn:{
      backgroundColor: 'tomato',
      color: 'white',
      fontWeight: 'bold',
      borderRadius: 20,
      width: 120,
      textAlign: 'center',
      paddingVertical: 5,
      height: 30
    },
    image: {
      width: 200,
      height: 200,
      borderRadius: 100
    }
})