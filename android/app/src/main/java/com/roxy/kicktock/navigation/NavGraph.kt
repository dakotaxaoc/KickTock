package com.roxy.kicktock.navigation

import androidx.compose.runtime.Composable
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.navArgument
import com.roxy.kicktock.ui.auth.LoginScreen
import com.roxy.kicktock.ui.auth.RegisterScreen
import com.roxy.kicktock.ui.feed.FeedScreen
import com.roxy.kicktock.ui.profile.EditProfileScreen
import com.roxy.kicktock.ui.profile.MyProfileScreen
import com.roxy.kicktock.ui.profile.ProfileScreen
import com.roxy.kicktock.ui.upload.UploadScreen

@Composable
fun NavGraph(
    navController: NavHostController,
    startDestination: String
) {
    NavHost(
        navController = navController,
        startDestination = startDestination
    ) {
        // Авторизация
        composable(Screen.Login.route) {
            LoginScreen(
                onNavigateToRegister = { navController.navigate(Screen.Register.route) },
                onLoginSuccess = {
                    navController.navigate(Screen.Feed.route) {
                        popUpTo(Screen.Login.route) { inclusive = true }
                    }
                }
            )
        }

        composable(Screen.Register.route) {
            RegisterScreen(
                onNavigateToLogin = { navController.popBackStack() },
                onRegisterSuccess = {
                    navController.navigate(Screen.Feed.route) {
                        popUpTo(Screen.Register.route) { inclusive = true }
                    }
                }
            )
        }

        // Лента
        composable(Screen.Feed.route) {
            FeedScreen(
                onNavigateToProfile = { userId ->
                    navController.navigate(Screen.Profile.createRoute(userId))
                },
                onNavigateToMyProfile = {
                    navController.navigate(Screen.MyProfile.route)
                },
                onNavigateToUpload = {
                    navController.navigate(Screen.Upload.route)
                }
            )
        }

        // Чужой профиль
        composable(
            route = Screen.Profile.route,
            arguments = listOf(navArgument("userId") { type = NavType.IntType })
        ) { backStackEntry ->
            val userId = backStackEntry.arguments?.getInt("userId") ?: return@composable
            ProfileScreen(
                userId = userId,
                onBack = { navController.popBackStack() }
            )
        }

        // Загрузка видео
        composable(Screen.Upload.route) {
            UploadScreen(
                onBack = { navController.popBackStack() },
                onSuccess = {
                    navController.navigate(Screen.Feed.route) {
                        popUpTo(Screen.Upload.route) { inclusive = true }
                    }
                }
            )
        }

        // Мой профиль
        composable(Screen.MyProfile.route) {
            MyProfileScreen(
                onBack = { navController.popBackStack() },
                onLogout = {
                    navController.navigate(Screen.Login.route) {
                        popUpTo(0) { inclusive = true }
                    }
                },
                onEditProfile = {
                    navController.navigate(Screen.EditProfile.route)
                }
            )
        }

        // Редактирование профиля
        composable(Screen.EditProfile.route) {
            EditProfileScreen(
                onBack = { navController.popBackStack() },
                onSaved = { navController.popBackStack() }
            )
        }
    }
}