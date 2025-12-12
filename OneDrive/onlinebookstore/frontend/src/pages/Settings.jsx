import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import axios from 'axios';
import '../styles/dashboard.css';

const Settings = () => {
    const { user, updateUser } = useAuth();
    const [loading, setLoading] = useState(false);
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [notificationSettings, setNotificationSettings] = useState({
        emailNotifications: true,
        orderUpdates: true,
        promotions: false
    });

    const handlePasswordChange = async (e) => {
        e.preventDefault();

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        if (passwordData.newPassword.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        try {
            setLoading(true);
            await axios.put('/api/users/change-password', {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });
            toast.success('Password changed successfully');
            setPasswordData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to change password');
        } finally {
            setLoading(false);
        }
    };

    const handleNotificationChange = async (setting) => {
        const newSettings = {
            ...notificationSettings,
            [setting]: !notificationSettings[setting]
        };
        setNotificationSettings(newSettings);

        try {
            await axios.put('/api/users/notification-settings', newSettings);
            toast.success('Settings updated');
        } catch (error) {
            toast.error('Failed to update settings');
        }
    };

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <Container>
                    <Link to="/dashboard" className="back-to-dashboard">
                        <i className="fas fa-arrow-left"></i> Back to Dashboard
                    </Link>
                    <h1>
                        <i className="fas fa-cog me-3"></i>
                        Settings
                    </h1>
                    <p>Manage your account preferences</p>
                </Container>
            </div>

            <Container>
                <Row>
                    {/* Change Password */}
                    <Col lg={6} className="mb-4">
                        <div className="dashboard-section">
                            <div className="section-header">
                                <h2 className="section-title">
                                    <i className="fas fa-lock me-2"></i>
                                    Change Password
                                </h2>
                            </div>
                            <Form onSubmit={handlePasswordChange}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Current Password</Form.Label>
                                    <Form.Control
                                        type="password"
                                        value={passwordData.currentPassword}
                                        onChange={(e) => setPasswordData({
                                            ...passwordData,
                                            currentPassword: e.target.value
                                        })}
                                        required
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>New Password</Form.Label>
                                    <Form.Control
                                        type="password"
                                        value={passwordData.newPassword}
                                        onChange={(e) => setPasswordData({
                                            ...passwordData,
                                            newPassword: e.target.value
                                        })}
                                        required
                                        minLength={6}
                                    />
                                    <Form.Text className="text-muted">
                                        Must be at least 6 characters
                                    </Form.Text>
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>Confirm New Password</Form.Label>
                                    <Form.Control
                                        type="password"
                                        value={passwordData.confirmPassword}
                                        onChange={(e) => setPasswordData({
                                            ...passwordData,
                                            confirmPassword: e.target.value
                                        })}
                                        required
                                    />
                                </Form.Group>

                                <Button
                                    type="submit"
                                    variant="primary"
                                    disabled={loading}
                                >
                                    {loading ? 'Updating...' : 'Update Password'}
                                </Button>
                            </Form>
                        </div>
                    </Col>

                    {/* Notification Settings */}
                    <Col lg={6} className="mb-4">
                        <div className="dashboard-section">
                            <div className="section-header">
                                <h2 className="section-title">
                                    <i className="fas fa-bell me-2"></i>
                                    Notifications
                                </h2>
                            </div>
                            <Form>
                                <Form.Check
                                    type="switch"
                                    id="email-notifications"
                                    label="Email Notifications"
                                    checked={notificationSettings.emailNotifications}
                                    onChange={() => handleNotificationChange('emailNotifications')}
                                    className="mb-3"
                                />
                                <Form.Check
                                    type="switch"
                                    id="order-updates"
                                    label="Order Updates"
                                    checked={notificationSettings.orderUpdates}
                                    onChange={() => handleNotificationChange('orderUpdates')}
                                    className="mb-3"
                                />
                                <Form.Check
                                    type="switch"
                                    id="promotions"
                                    label="Promotional Emails"
                                    checked={notificationSettings.promotions}
                                    onChange={() => handleNotificationChange('promotions')}
                                    className="mb-3"
                                />
                            </Form>
                        </div>
                    </Col>

                    {/* Account Information */}
                    <Col lg={12} className="mb-4">
                        <div className="dashboard-section">
                            <div className="section-header">
                                <h2 className="section-title">
                                    <i className="fas fa-user me-2"></i>
                                    Account Information
                                </h2>
                            </div>
                            <Row>
                                <Col md={6} className="mb-3">
                                    <strong>Name:</strong> {user?.firstName} {user?.lastName}
                                </Col>
                                <Col md={6} className="mb-3">
                                    <strong>Email:</strong> {user?.email}
                                </Col>
                                <Col md={6} className="mb-3">
                                    <strong>Member Since:</strong> {new Date(user?.createdAt).toLocaleDateString()}
                                </Col>
                                <Col md={6} className="mb-3">
                                    <strong>Account Type:</strong> {user?.role}
                                </Col>
                            </Row>
                        </div>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default Settings;
