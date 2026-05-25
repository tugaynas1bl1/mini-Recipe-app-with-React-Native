import { StyleSheet, Text, View, ScrollView, Image, ActivityIndicator } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useLocalSearchParams, useNavigation } from 'expo-router'

const RecipeDetails = () => {

    const { id } = useLocalSearchParams()
    const [recipe, setRecipe] = useState(null)
    const [loading, setLoading] = useState(true)
    const navigator = useNavigation()

    const getRecipe = async () => {
        try {
            const res = await fetch(`https://dummyjson.com/recipes/${id}`)
            if (res.ok) {
                const data = await res.json()
                setRecipe(data)
            }
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        getRecipe()
    }, [])

    if (loading) {
        return (
            <View style={styles.loader}>
                <ActivityIndicator size="large" />
            </View>
        )
    }

    if (!recipe) {
        return (
            <View style={styles.loader}>
                <Text>Recipe not found</Text>
            </View>
        )
    }

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

            
            <Image
                source={{ uri: recipe.image }}
                style={styles.image}
            />

            <Text onPress={() => navigator.goBack()} style={styles.arrow}>←</Text>

            <View style={styles.content}>

                <Text style={styles.title}>{recipe.name}</Text>

                {/* INFO ROW */}
                <View style={styles.row}>
                    <Text style={styles.badge}>{recipe.cuisine}</Text>
                    <Text style={styles.badge}>{recipe.difficulty}</Text>
                    <Text style={styles.badge}>{recipe.servings} servings</Text>
                </View>

                <Text style={styles.sectionTitle}>Ingredients</Text>
                {recipe.ingredients.map((item, index) => (
                    <Text key={index} style={styles.listItem}>
                        • {item}
                    </Text>
                ))}

                <Text style={styles.sectionTitle}>Instructions</Text>
                {recipe.instructions.map((item, index) => (
                    <Text key={index} style={styles.listItem}>
                        {index + 1}. {item}
                    </Text>
                ))}

                <Text style={styles.footer}>
                    ⏱ Prep: {recipe.prepTimeMinutes} min | Cook: {recipe.cookTimeMinutes} min
                </Text>

            </View>
        </ScrollView>
    )
}

export default RecipeDetails

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff'
    },
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    arrow: {
        position: 'absolute',
        top: 30,
        left: 20,
        backgroundColor: 'black',
        color: 'white',
        borderRadius: 20,
        width: 70,
        height: 40,
        textAlign: 'center',
        fontSize: 27,
        fontWeight: 'bold'
    },
    image: {
        width: '100%',
        height: 250,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20
    },
    content: {
        padding: 16
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 10
    },
    row: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 15,
        flexWrap: 'wrap'
    },
    badge: {
        backgroundColor: '#f2f2f2',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 12,
        fontSize: 12
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginTop: 15,
        marginBottom: 8
    },
    listItem: {
        fontSize: 14,
        marginBottom: 6,
        color: '#333'
    },
    footer: {
        marginTop: 20,
        fontSize: 13,
        color: 'gray'
    }
})